"""Draw editable diagrams and their vector report exports from the same geometry."""

from html import escape
from math import atan2, cos, pi, sin
from pathlib import Path
import xml.etree.ElementTree as ET

import cairo

INK = '#242424'
CREAM = '#fff5e5'
WHITE = '#ffffff'
MUTED = '#575757'
FONT = 'Liberation Sans'


def element(container, tag, **attrs):
    return ET.SubElement(container, tag, {key: str(value) for key, value in attrs.items()})


def geometry(cell, **dimensions):
    return element(cell, 'mxGeometry', **{'as': 'geometry'}, **dimensions)


def point(parent, xy, role=None):
    return element(parent, 'mxPoint', x=xy[0], y=xy[1], **({'as': role} if role else {}))


class Diagram:
    def __init__(self, path):
        self.path = Path(path)
        self.document = ET.Element('mxfile', host='app.diagrams.net', type='device')

    def write(self):
        ET.indent(self.document)
        ET.ElementTree(self.document).write(self.path, encoding='utf-8', xml_declaration=True)


class Page:
    def __init__(self, diagram, key, title, size, pdf=None, frame=True):
        tab = element(diagram.document, 'diagram', id=key, name=title)
        self.width, self.height = size
        model = element(tab, 'mxGraphModel', grid=1, gridSize=4, guides=1, tooltips=1, connect=1,
                        arrows=1, fold=1, page=1, pageScale=1, pageWidth=self.width, pageHeight=self.height,
                        background=WHITE, math=0, shadow=0)
        self.root = element(model, 'root')
        element(self.root, 'mxCell', id=0)
        element(self.root, 'mxCell', id=1, parent=0)
        self.serial = 0
        self.surface = cairo.PDFSurface(str(pdf), self.width, self.height) if pdf is not None else None
        self.ctx = cairo.Context(self.surface) if self.surface else None
        if self.ctx:
            self.color(WHITE)
            self.ctx.paint()
        if frame:
            self.frame(title)

    def color(self, value):
        self.ctx.set_source_rgb(*(int(value[i:i + 2], 16) / 255 for i in (1, 3, 5)))

    def key(self):
        self.serial += 1
        return f'item-{self.serial}'

    def vertex(self, key, box, value='', style='', parent='1', connectable=0):
        cell = element(self.root, 'mxCell', id=key, vertex=1, parent=parent, value=value,
                       style=style, connectable=connectable)
        return geometry(cell, **dict(zip(('x', 'y', 'width', 'height'), box)))

    def frame(self, title):
        x, y = 18, 18
        box = (x, y, self.width - 36, self.height - 36)
        tab = min(self.width - 60, max(240, len(title) * 7 + 34))
        self.vertex('frame', box, title, 'shape=umlFrame;pointerEvents=0;connectable=0;'
                    f'width={tab};height=27;fillColor=none;strokeColor={INK};fontColor={INK};'
                    'fontFamily=Arial;fontSize=14;fontStyle=1;spacingLeft=10;verticalAlign=top;align=left;')
        self.paint_rect(box, None, INK)
        self.paint_line([(x, y + 27), (x + tab - 13, y + 27), (x + tab, y + 14), (x + tab, y)])
        self.paint_text(title, (x + 11, y, tab - 26, 27), 14, True, 'left')

    def paint_rect(self, box, fill, stroke):
        if not self.ctx:
            return
        self.ctx.rectangle(*box)
        if fill:
            self.color(fill)
            self.ctx.fill_preserve()
        if stroke:
            self.color(stroke)
            self.ctx.set_line_width(1)
            self.ctx.stroke()
        else:
            self.ctx.new_path()

    def rect(self, box, fill=WHITE, stroke=INK, key=None, parent='1', position=None, connectable=0, style=''):
        key = key or self.key()
        self.vertex(key, position or box, '', f'rounded=0;fillColor={fill or "none"};strokeColor={stroke or "none"};{style}', parent, connectable)
        self.paint_rect(box, fill, stroke)
        return key

    def paint_text(self, text, box, size=14, bold=False, align='center', color=INK):
        if not self.ctx:
            return
        x, y, w, h = box
        self.ctx.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL)
        self.ctx.set_font_size(size)
        self.color(color)
        lines = text.split('\n')
        baseline = y + h / 2 - (len(lines) - 1) * size * 0.62 + size * 0.32
        for i, line in enumerate(lines):
            width = self.ctx.text_extents(line).x_advance
            origin = x if align == 'left' else x + (w - width) / 2
            self.ctx.move_to(origin, baseline + i * size * 1.24)
            self.ctx.show_text(line)

    def text(self, box, text, size=14, bold=False, align='center', color=INK, parent='1', position=None):
        self.vertex(self.key(), position or box, escape(text).replace('\n', '<br>'),
                    f'text;html=1;overflow=visible;whiteSpace=wrap;strokeColor=none;fillColor=none;'
                    f'fontFamily=Arial;fontColor={color};fontSize={size};fontStyle={int(bold)};'
                    f'spacing=0;verticalAlign=middle;align={align};', parent)
        self.paint_text(text, box, size, bold, align, color)

    def paint_line(self, points, dashed=False, color=INK):
        if not self.ctx:
            return
        self.ctx.move_to(*points[0])
        for xy in points[1:]:
            self.ctx.line_to(*xy)
        self.ctx.set_line_width(1.05)
        self.color(color)
        self.ctx.set_dash([5, 4] if dashed else [])
        self.ctx.stroke()
        self.ctx.set_dash([])

    def edge(self, path, source=None, target=None, dashed=False, arrow=False, source_anchor=None, target_anchor=None, paint=True):
        key = self.key()
        attrs = {attr: node for attr, node in (('source', source), ('target', target)) if node}
        style = (f'edgeStyle=none;strokeColor={INK};rounded=0;html=1;startArrow=none;'
                 f'endArrow={"open" if arrow else "none"};endFill=0;dashed={int(dashed)};')
        if source_anchor:
            style += f'exitX={source_anchor[0]};exitY={source_anchor[1]};exitPerimeter=0;'
        if target_anchor:
            style += f'entryX={target_anchor[0]};entryY={target_anchor[1]};entryPerimeter=0;'
        cell = element(self.root, 'mxCell', id=key, edge=1, parent=1, style=style, **attrs)
        g = geometry(cell, relative=1)
        if not source:
            point(g, path[0], 'sourcePoint')
        if not target:
            point(g, path[-1], 'targetPoint')
        if len(path) > 2:
            bends = element(g, 'Array', **{'as': 'points'})
            for xy in path[1:-1]:
                point(bends, xy)
        if paint:
            self.paint_line(path, dashed)
            if arrow:
                x, y = path[-1]
                theta = atan2(y - path[-2][1], x - path[-2][0])
                self.paint_line([(x - 8 * cos(theta - .45), y - 8 * sin(theta - .45)),
                                  (x, y), (x - 8 * cos(theta + .45), y - 8 * sin(theta + .45))])
        return cell

    def port(self, node, anchor, xy, tooltip):
        key = self.key()
        cell = element(self.root, 'mxCell', id=key, vertex=1, parent=node, value='', tooltip=tooltip,
                       connectable=1, style=f'shape=rectangle;fillColor={WHITE};strokeColor={INK};')
        point(geometry(cell, relative=1, x=anchor[0], y=anchor[1], width=10, height=10), (-5, -5), 'offset')
        self.paint_rect((xy[0] - 5, xy[1] - 5, 10, 10), WHITE, INK)
        return key

    def interface(self, source, target, label, label_box):
        source_id, source_box, a = source
        target_id, target_box, b = target
        (x, y, w, h), (tx, ty, tw, th) = source_box, target_box
        start = (x + w * a[0], y + h * a[1])
        end = (tx + tw * b[0], ty + th * b[1])
        centre = ((start[0] + end[0]) / 2, (start[1] + end[1]) / 2)
        theta = atan2(end[1] - start[1], end[0] - start[0])
        self.paint_line([start, end])
        required = self.port(source_id, a, start, f'Requires {label}')
        provided = self.port(target_id, b, end, f'Provides {label}')
        edge = self.edge([start, end], required, provided, paint=False)
        edge.set('value', escape(label))
        edge.set('style', edge.get('style') + 'fontSize=13;fontFamily=Arial;labelBackgroundColor=#ffffff;')
        g = edge.find('mxGeometry')
        point(g, (label_box[0] + label_box[2] / 2 - centre[0], label_box[1] + label_box[3] / 2 - centre[1]), 'offset')
        for style in ('shape=rectangle;strokeColor=none;',
                      f'shape=providedRequiredInterface;strokeColor={INK};rotation={round(180 + theta * 180 / pi)};'):
            mark = element(self.root, 'mxCell', id=self.key(), vertex=1, connectable=0, parent=edge.get('id'),
                           value='', style=style + f'fillColor={WHITE};pointerEvents=0;')
            point(geometry(mark, relative=1, x=0, y=0, width=19, height=19), (-9.5, -9.5), 'offset')
        if self.ctx:
            self.ctx.save()
            self.ctx.translate(*centre)
            self.ctx.rotate(theta)
            self.paint_rect((-9.5, -9.5, 19, 19), WHITE, None)
            self.ctx.set_line_width(1.1)
            self.color(INK)
            self.ctx.arc(2, 0, 5.2, 0, 2 * pi)
            self.ctx.stroke()
            self.ctx.arc(2, 0, 8.5, pi / 2, 3 * pi / 2)
            self.ctx.stroke()
            self.ctx.restore()
        self.paint_text(label, label_box, 13)

    def finish(self):
        if self.surface:
            self.surface.finish()
