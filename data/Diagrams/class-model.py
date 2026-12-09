"""Build the native Draw.io class model and vector report sheets from current code.

From the repository root, run python3 data/Diagrams/class-model.py after installing
frontend dependencies. The exporter uses Graphviz, Pycairo, and Poppler pdfunite.
"""

from dataclasses import dataclass
from html import escape
import json
from math import ceil, hypot
from pathlib import Path
import re
from subprocess import check_output, run
from tempfile import TemporaryDirectory

from diagram_canvas import CREAM, FONT, INK, WHITE, Diagram, Page


@dataclass(frozen=True)
class Class:
    sheet: int
    name: str
    source: str = ""
    attributes: tuple[str, ...] = ()
    operations: tuple[str, ...] = ()


@dataclass(frozen=True)
class Relationship:
    source: str
    target: str
    action: str
    multiplicities: tuple[str, str] | None = None


SHEETS = (
    "Frontend shell",
    "Backend runtime",
    "Climbing Areas UI",
    "Climbing Areas backend",
    "Routes UI",
    "Routes backend",
    "My Logbook UI",
    "My Logbook backend",
    "Equipment inventory UI",
    "Equipment record UI",
    "Equipment backend",
    "Domain model – Climbers, attempts, and equipment",
    "Domain model – Routes and climbing areas",
    "Authentication design",
    "Proposed feature classes",
)


def ui(sheet, name):
    return Class(sheet, name, f"frontend/src/views/{name}.vue")


def server(controller_sheet, controller, repository, route, storage=None):
    return (
        Class(controller_sheet, f"{controller}Controller", f"backend/controllers/{route}.route.js"),
        Class(controller_sheet, f"{repository}Repository", f"backend/utils/repository/{storage or route}.repository.js"),
    )


CLASSES = (
    Class(1, "FrontendBootstrap", "frontend/src/main.js", ("− App: Vue component", "− router: Router"),
          ("− createApp(App)", "− use(router)", "− mount('#app')")),
    Class(1, "VueApplication", attributes=("− root: App", "− mountTarget: #app"),
          operations=("+ use(router)", "+ mount(target)")),
    Class(1, "App", "frontend/src/App.vue", operations=("− @browse-areas → router.push('/climbing-areas')",)),
    Class(1, "Router", "frontend/src/router/index.js", ("− history: WebHistory", "− routes: RouteRecord[]"),
          ("+ resolve(location)", "+ push(location)")),
    ui(1, "HomeView"),
    Class(2, "ExpressServer", "backend/server.js"),
    Class(2, "DbPool", "backend/utils/db.include.js",
          ("− host: string", "− user: string", "− password: string", "− database: string",
           "− connectionLimit: number", "− waitForConnections: boolean"),
          ("+ execute(sql, values)", "+ query(sql, values)", "+ end()")),
    ui(3, "ClimbingAreasView"), ui(3, "ClimbingAreaRecordView"),
    *server(4, "ClimbingArea", "ClimbingArea", "climbing-areas"),
    ui(5, "RoutesView"), ui(5, "RouteRecordView"), Class(5, "RouteCatalog", "frontend/src/data/routes.js"),
    *server(6, "Route", "Route", "routes"),
    ui(7, "LogbookView"), ui(7, "LogbookRecordView"),
    *server(8, "Logbook", "Logbook", "logbook"),
    ui(9, "EquipmentView"), ui(10, "EquipmentRecordView"),
    *server(11, "Equipment", "Equipment", "equipment"),
    *(Class(12, name, "data/1_creation.sql") for name in ("User", "ClimbingAttempt", "Equipment")),
    *(Class(13, name, "data/1_creation.sql") for name in ("Route", "ClimbingArea")),
    Class(14, "AuthController", attributes=("− userAuth: UserAuth", "− users: UserRepository"),
          operations=("+ signIn(email, password)", "+ signOut()", "+ register(details)")),
    Class(14, "UserAuth", attributes=("− users: UserRepository",),
          operations=("+ verifyCredentials(email, password)", "+ restoreSession(userId)")),
    Class(14, "UserRepository", operations=("+ findByEmail(email)", "+ findById(userId)", "+ createUser(details)")),
    Class(15, "AreaFavourite", attributes=("− climberId: number", "− areaId: number"),
          operations=("+ save()",)),
    Class(15, "EquipmentReservation", attributes=("− climberId: number", "− equipmentId: number", "− pickupTime: datetime"),
          operations=("+ reserve()",)),
    Class(15, "EquipmentServiceRecord", attributes=("− equipmentId: number", "− serviceDate: date", "− notes: string"),
          operations=("+ recordService()",)),
)

RELATIONSHIPS = (
    Relationship("FrontendBootstrap", "VueApplication", "Creates"),
    Relationship("FrontendBootstrap", "App", "Uses root"),
    Relationship("App", "Router", "Navigates via"),
    Relationship("Router", "HomeView", "Opens at /"),
    Relationship("Router", "ClimbingAreasView", "Opens"),
    Relationship("Router", "RoutesView", "Opens"),
    Relationship("Router", "LogbookView", "Opens"),
    Relationship("Router", "EquipmentView", "Opens"),
    Relationship("ExpressServer", "ClimbingAreaController", "Mounts"),
    Relationship("ExpressServer", "RouteController", "Mounts"),
    Relationship("ExpressServer", "LogbookController", "Mounts"),
    Relationship("ExpressServer", "EquipmentController", "Mounts"),
    Relationship("ClimbingAreasView", "ClimbingAreaRecordView", "Opens"),
    Relationship("ClimbingAreasView", "ClimbingAreaController", "Lists or deletes"),
    Relationship("ClimbingAreaRecordView", "ClimbingAreaController", "Loads or saves"),
    Relationship("ClimbingAreaController", "ClimbingAreaRepository", "Reads or writes areas"),
    Relationship("ClimbingAreaRepository", "DbPool", "Executes SQL"),
    Relationship("ClimbingAreaRepository", "ClimbingArea", "Reads or stores"),
    Relationship("RoutesView", "RouteRecordView", "Opens"),
    Relationship("RoutesView", "RouteCatalog", "Lists or deletes"),
    Relationship("RouteRecordView", "RouteCatalog", "Loads or saves"),
    Relationship("RouteCatalog", "RouteController", "Requests route records"),
    Relationship("RouteController", "RouteRepository", "Reads or writes routes"),
    Relationship("RouteRepository", "DbPool", "Executes SQL"),
    Relationship("RouteRepository", "Route", "Reads or stores"),
    Relationship("LogbookView", "LogbookRecordView", "Opens"),
    Relationship("LogbookView", "LogbookController", "Lists or deletes"),
    Relationship("LogbookRecordView", "LogbookController", "Loads or saves"),
    Relationship("LogbookController", "LogbookRepository", "Reads or writes attempts"),
    Relationship("LogbookRepository", "DbPool", "Executes SQL"),
    Relationship("LogbookRepository", "ClimbingAttempt", "Reads or stores"),
    Relationship("EquipmentView", "EquipmentRecordView", "Opens"),
    Relationship("EquipmentView", "EquipmentController", "Lists or borrows"),
    Relationship("EquipmentRecordView", "EquipmentController", "Edits or returns"),
    Relationship("EquipmentController", "EquipmentRepository", "Updates inventory or loans"),
    Relationship("EquipmentRepository", "DbPool", "Executes SQL"),
    Relationship("EquipmentRepository", "Equipment", "Reads or stores"),
    Relationship("User", "ClimbingAttempt", "Records", ("1", "0..*")),
    Relationship("ClimbingAttempt", "Route", "Concerns", ("0..*", "1")),
    Relationship("User", "Equipment", "Borrows", ("0..1", "0..*")),
    Relationship("Route", "ClimbingArea", "Located at", ("0..*", "1")),
    Relationship("Equipment", "ClimbingArea", "Belongs to an indoor gym", ("0..*", "1")),
    Relationship("ExpressServer", "AuthController", "Planned mount"),
    Relationship("AuthController", "UserAuth", "Authenticates via"),
    Relationship("AuthController", "UserRepository", "Registers users via"),
    Relationship("UserAuth", "UserRepository", "Looks up users"),
    Relationship("UserRepository", "User", "Reads or stores"),
    Relationship("AreaFavourite", "ClimbingArea", "Saves an area"),
    Relationship("EquipmentReservation", "Equipment", "Reserves an item"),
    Relationship("EquipmentServiceRecord", "Equipment", "Documents service"),
)


DIRECTORY = Path(__file__).resolve().parent
PROJECT = DIRECTORY.parent.parent
OWNER = {item.name: item.sheet for item in CLASSES}
CROSS_LINKS = {
    link: f"L{index:02}"
    for index, link in enumerate(
        (link for link in RELATIONSHIPS if OWNER[link.source] != OWNER[link.target]), 1
    )
}


def inventory():
    sources = sorted({item.source for item in CLASSES if item.source and not item.source.endswith('.sql')})
    modules = json.loads(check_output(['node', DIRECTORY / 'class-members.cjs', *sources], text=True))
    sql = (PROJECT / 'data/1_creation.sql').read_text()
    model = {}
    for item in CLASSES:
        members = modules.get(item.source, {'attributes': [], 'operations': []})
        attributes = [*item.attributes, *members['attributes']]
        if item.source.endswith('.sql'):
            table = re.search(rf'CREATE TABLE `?{item.name}`? \(\n(.+?)\n\)', sql, re.S).group(1)
            for row in table.splitlines():
                field, db_type = row.strip().split(maxsplit=2)[:2]
                nullable = ' | null' if ' NOT NULL' not in row else ''
                attributes.append(f'+ {field}: {db_type}{nullable}')
        model[item.name] = (attributes, [*item.operations, *members['operations']])
    return model


def class_node(item, members):
    attributes, operations = members[item.name]
    name = escape(item.name)
    if item.sheet >= 14:
        name = f'<FONT POINT-SIZE="9">&#171;proposed&#187;</FONT><BR/>{name}'
    rows = [f'<TR><TD BGCOLOR="{CREAM}"><B>{name}</B></TD></TR>']
    for title, lines in [('Attributes', attributes), ('Operations', operations)]:
        body = '<BR ALIGN="LEFT"/>'.join(escape(line) for line in lines) if lines else '—'
        rows.append(f'<HR/><TR><TD ALIGN="LEFT"><B>{title}</B><BR ALIGN="LEFT"/>{body}<BR ALIGN="LEFT"/></TD></TR>')
    return (f'{item.name} [shape=plain, label=<<TABLE BORDER="1" CELLBORDER="0" '
            f'CELLSPACING="0" CELLPADDING="7" COLOR="{INK}">{"".join(rows)}</TABLE>>];')


def edge(source, target, link, label=None, cross=False):
    options = [f'label={json.dumps(link.action if label is None else label)}']
    if link.multiplicities:
        a, b = link.multiplicities
        options += ['arrowhead=none', f'taillabel="{a}"', f'headlabel="{b}"']
    else:
        options += ['style=dashed', 'arrowhead=vee']
    if cross:
        options += ['color="#575757"', 'fontcolor="#3d3d3d"']
    if link.target == "DbPool" and source == link.source and target == link.target:
        options.append('constraint=false')
    return f'{source} -> {target} [{", ".join(options)}];'


def panel_edge(link, sheet):
    source_sheet, target_sheet = OWNER[link.source], OWNER[link.target]
    if source_sheet == target_sheet == sheet:
        return edge(link.source, link.target, link)
    if sheet not in (source_sheet, target_sheet):
        return ''
    outgoing = sheet == source_sheet
    other_sheet, other_class = (target_sheet, link.target) if outgoing else (source_sheet, link.source)
    identifier = CROSS_LINKS[link]
    direction = 'To' if outgoing else 'From'
    label = json.dumps(f'{identifier}  {direction} sheet {other_sheet}\n{other_class}\n{link.action}')
    marker = f'{identifier} [label={label}, shape=box, style=filled, fillcolor="{CREAM}", color="#575757", fontsize=9, margin="0.13,0.07"];'
    source, target = (link.source, identifier) if outgoing else (identifier, link.target)
    return marker + '\n' + edge(source, target, link, label='', cross=True)


def diagram(members, sheet=None):
    direction = 'LR' if sheet in (1, 2) else 'TB'
    lines = [
        'digraph MyRockClassModel {',
        f'graph [rankdir={direction}, nodesep=0.24, ranksep=0.39, fontname="{FONT}", fontsize=13, labelloc=t, labeljust=l];',
        f'node [fontname="{FONT}", fontsize=11];',
        f'edge [fontname="{FONT}", fontsize=9, arrowsize=0.65, color="{INK}"];',
    ]
    if sheet is None:
        for number, name in enumerate(SHEETS, 1):
            lines += [
                f'subgraph cluster_{number} {{',
                f'label={json.dumps(f"{number}  {name}")};',
                'color="#8c8378"; margin=16;',
                *(class_node(item, members) for item in CLASSES if item.sheet == number),
                '}',
            ]
        for link in RELATIONSHIPS:
            identifier = CROSS_LINKS.get(link)
            label = f"{identifier}  {link.action}" if identifier else link.action
            lines.append(edge(link.source, link.target, link, label, bool(identifier)))
    else:
        lines.extend(class_node(item, members) for item in CLASSES if item.sheet == sheet)
        lines.extend(panel_edge(link, sheet) for link in RELATIONSHIPS)
        if sheet in (3, 5, 7):
            views = [item.name for item in CLASSES if item.sheet == sheet and item.name.endswith('View')]
            lines.append('{rank=same; ' + '; '.join(views) + ';}')
    return '\n'.join([*lines, '}'])


def bezier_polyline(points):
    output = [points[0]]
    for first in range(0, len(points) - 1, 3):
        a, b, c, d = points[first:first + 4]
        steps = max(3, min(16, ceil(sum(hypot(v[0] - u[0], v[1] - u[1]) for u, v in zip((a, b, c), (b, c, d))) / 18)))
        for step in range(1, steps + 1):
            t = step / steps
            u = 1 - t
            output.append(tuple(u**3*a[i] + 3*u*u*t*b[i] + 3*u*t*t*c[i] + t**3*d[i] for i in (0, 1)))
    return output


def export_chart(book, members, path, sheet=None):
    # DOT supplies the shared node geometry and edge routes for the editable and PDF views.
    data = json.loads(check_output(['dot', '-Tjson'], input=diagram(members, sheet), text=True))
    _, _, width, height = map(float, data['bb'].split(','))
    title = f'class {sheet} – {SHEETS[sheet - 1]}' if sheet else 'class myRock – Complete class model'
    page = Page(book, f'class-{sheet or "master"}', title, (ceil(width) + 72, ceil(height) + 96), path)
    xy = lambda p: (p[0] + 36, height + 60 - p[1])
    nodes = {}
    for obj in data['objects']:
        key = obj['name']
        if 'bb' in obj:
            left, bottom, right, top = map(float, obj['bb'].split(','))
            box = (*xy((left, top)), right - left, top - bottom)
            page.rect(box, None, '#8c8378')
            page.text((box[0] + 8, box[1], box[2] - 16, 20), obj['label'], 12, True, 'left')
            continue
        if 'pos' not in obj:
            continue
        x, y = xy(tuple(map(float, obj['pos'].split(','))))
        w, h = (72 * float(obj[k]) for k in ('width', 'height'))
        box = (x - w / 2, y - h / 2, w, h)
        nodes[obj['_gvid']] = (key, box)
        page.rect(box, WHITE if key in members else CREAM, key=key, connectable=1)
        # Header is a shaded compartment. Members and headers are native text cells.
        font_size, bold = 11, False
        for command in obj.get('_ldraw_', []):
            op = command['op']
            if op == 'P' and key in members:
                corners = list(map(xy, command['points']))
                l, t = min(p[0] for p in corners), min(p[1] for p in corners)
                r, b = max(p[0] for p in corners), max(p[1] for p in corners)
                page.rect((l, t, r - l, b - t), CREAM, None, parent=key, position=(l - box[0], t - box[1], r - l, b - t))
            elif op == 'F':
                font_size = command['size']
                bold = False
            elif op == 't':
                bold = bool(command['fontchar'] & 1)
            elif op == 'T':
                tx, ty = xy(command['pt'])
                tw = command['width']
                tx -= {'l': 0, 'c': tw / 2, 'r': tw}[command['align']]
                ty -= font_size * .82
                section_title = key in members and command['text'] in ('Attributes', 'Operations')
                if section_title:
                    rule_y = ty - 3.5
                    page.rect((box[0], rule_y, box[2], .6), INK, None, parent=key,
                              position=(0, rule_y - box[1], box[2], .6))
                text_box = (tx, ty, tw + 3, font_size)
                page.text(text_box, command['text'], font_size, bold or section_title, 'left', parent=key,
                          position=(tx - box[0], ty - box[1], tw + 3, font_size))

    def anchor(box, at):
        return tuple(min(1, max(0, (at[i] - box[i]) / box[i+2])) for i in (0, 1))

    def draw_labels(spec):
        size = 9
        for cmd in spec:
            if cmd['op'] == 'F':
                size = cmd['size']
            if cmd['op'] == 'T':
                x, y = xy(cmd['pt'])
                width = cmd['width']
                x -= {'l': 0, 'c': width / 2, 'r': width}[cmd['align']]
                page.text((x, y - size * .82, width + 3, size), cmd['text'], size, align='left')

    for obj in data.get('edges', []):
        source, source_box = nodes[obj['tail']]
        target, target_box = nodes[obj['head']]
        route = next(cmd['points'] for cmd in obj['_draw_'] if cmd['op'] == 'b')
        points = list(map(xy, bezier_polyline(route)))
        arrow = obj.get('arrowhead') != 'none'
        if arrow:
            tip = obj['pos'].split()[0]
            if tip.startswith('e,'):
                points.append(xy(tuple(map(float, tip.split(',')[1:]))))
        page.edge(points, source, target, dashed=obj.get('style') == 'dashed', arrow=arrow,
                  source_anchor=anchor(source_box, points[0]), target_anchor=anchor(target_box, points[-1]))
        for key in ('_ldraw_', '_hldraw_', '_tldraw_'):
            draw_labels(obj.get(key, []))
    page.finish()


def main():
    members = inventory()
    editable = Diagram(DIRECTORY / 'Class-Diagrams.drawio')
    with TemporaryDirectory() as temporary:
        work = Path(temporary)
        export_chart(editable, members, work / 'Class-Model.pdf')
        sheets = [work / f'sheet-{index}.pdf' for index in range(1, len(SHEETS) + 1)]
        for index, destination in enumerate(sheets, 1):
            export_chart(editable, members, destination, index)
        run(['pdfunite', *sheets, work / 'Class-Model-Sheets.pdf'], check=True)
        for name in ('Class-Model.pdf', 'Class-Model-Sheets.pdf'):
            (DIRECTORY / name).write_bytes((work / name).read_bytes())
    editable.write()


if __name__ == '__main__':
    main()
