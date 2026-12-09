"""Build the editable component diagrams, planning chart, and wireframes.

From the repository root, run python3 data/Diagrams/project-diagrams.py.
The exporter uses Pycairo, pdftotext and pdfunite.
"""

from pathlib import Path
import re
from subprocess import check_output, run
from tempfile import TemporaryDirectory

from diagram_canvas import CREAM, INK, MUTED, WHITE, Diagram, Page

DIRECTORY = Path(__file__).resolve().parent
GANTT_PDF = DIRECTORY / 'Gantt-Planned.pdf'


def component(page, key, box, title):
    x, y, width, _ = box
    page.rect(box, CREAM, key=key, connectable=1)
    page.text((x + 12, y + 8, width - 36, 16), '«component»', 12,
              parent=key, position=(12, 8, width - 36, 16))
    page.text((x + 12, y + 27, width - 44, 24), title, 17, True,
              parent=key, position=(12, 27, width - 44, 24))
    page.vertex(page.key(), (width - 30, 25, 16, 16),
                style=f'shape=component;jettyWidth=7;jettyHeight=3;fillColor={WHITE};strokeColor={INK};',
                parent=key)
    page.paint_rect((x + width - 28, y + 25, 13, 16), WHITE, INK)
    for dy in (28, 35):
        page.paint_rect((x + width - 31, y + dy, 7, 3), WHITE, INK)
    return key, box


def horizontal(page, source, target, label):
    _, (sx, y, sw, sh) = source
    _, (tx, _, tw, _) = target
    if sx < tx:
        start, end = sx + sw, tx
        required, provided = (1, .5), (0, .5)
    else:
        start, end = tx + tw, sx
        required, provided = (0, .5), (1, .5)
    page.interface((*source, required), (*target, provided), label,
                   (start + 4, y + sh / 2 - 30, end - start - 8, 24))


def vertical(page, source, target, label, label_width=192):
    _, (x, y, w, h) = source
    _, (_, ty, _, _) = target
    page.interface((*source, (.5, 1)), (*target, (.5, 0)), label,
                   (x + w / 2 + 14, (y + h + ty) / 2 - 12, label_width, 24))


def climbing_areas(book, path):
    page = Page(book, 'areas', 'cmp Climbing Areas', (1240, 435), path)
    browse = component(page, 'browse', (54, 100, 255, 58), 'Browse climbing areas')
    details = component(page, 'details', (493, 100, 255, 58), 'View area details')
    area_map = component(page, 'map', (930, 100, 255, 58), 'Explore on a map *')
    saved = component(page, 'saved', (54, 290, 255, 58), 'Open saved areas *')
    favourite = component(page, 'favourite', (493, 290, 255, 58), 'Save to favourites *')
    nearby = component(page, 'nearby', (930, 290, 255, 58), 'Find nearby areas *')
    horizontal(page, browse, details, 'Open the selected area')
    horizontal(page, details, area_map, 'Centre the map on the area')
    vertical(page, browse, saved, 'Show the saved list')
    vertical(page, details, favourite, 'Save the selected area')
    vertical(page, area_map, nearby, 'Find nearby areas', label_width=141)
    page.text((54, 372, 410, 23), '* Planned feature.', 13, align='left', color=MUTED)
    page.finish()


def logbook(book, path):
    page = Page(book, 'logbook', 'cmp My Logbook', (1190, 422), path)
    record = component(page, 'record', (448, 96, 285, 58), 'Record a climbing attempt')
    route = component(page, 'route', (54, 96, 240, 58), 'Choose a route')
    history = component(page, 'history', (448, 282, 285, 58), 'Review attempt history')
    export = component(page, 'export', (891, 282, 245, 58), 'Save logbook export *')
    horizontal(page, record, route, 'Load routes for the form')
    vertical(page, record, history, 'Show the saved attempt')
    horizontal(page, history, export, 'Save export')
    page.text((54, 365, 320, 22), '* Planned feature.', 13, align='left', color=MUTED)
    page.finish()


def equipment(book, path):
    page = Page(book, 'equipment', 'cmp Equipment', (1200, 430), path)
    inventory = component(page, 'inventory', (470, 96, 260, 58), 'Browse equipment')
    item = component(page, 'item', (470, 292, 260, 58), 'Inspect an item')
    loans = component(page, 'loans', (50, 292, 254, 58), 'Borrow the item')
    maintenance = component(page, 'maintenance', (896, 292, 254, 58), 'Mark for maintenance')
    vertical(page, inventory, item, 'Open the selected item')
    horizontal(page, item, loans, 'Start a loan for this item')
    horizontal(page, item, maintenance, 'Set the item condition')
    page.finish()


def components(book, temporary):
    files = [temporary / f'component-{i}.pdf' for i in range(1, 4)]
    for draw, path in zip((climbing_areas, logbook, equipment), files):
        draw(book, path)
    return files


def field(page, x, y, w, label, fill=WHITE, size=14):
    page.rect((x, y, w, 34), fill)
    page.text((x + 10, y, w - 20, 34), label, size, align='left')


def wireframe(book, key, title, tagline, height, image):
    page = Page(book, key, 'Wireframe – ' + title, (932, height), image)
    nav = ('Logo', 'Climbing Areas', 'Routes', 'Equipment', 'My Logbook', 'Login')
    for i, label in enumerate(nav):
        field(page, 46 + i * 140, 62, 140, label, CREAM if label == title else WHITE)
    page.text((46, 112, 520, 35), title, 29, True, 'left')
    page.text((46, 155, 840, 23), tagline, 14, align='left', color=MUTED)
    page.rect((46, height - 79, 840, 36), CREAM)
    page.text((46, height - 79, 840, 36), 'myRock   ·   Project members   ·   GitHub   ·   Legal information', 13)
    return page


def draw_areas(book, image):
    page = wireframe(book, 'wireframe-areas', 'Climbing Areas', 'Discover indoor gyms and outdoor climbing areas around the world.', 650, image)
    field(page, 724, 113, 162, '+ Add area', CREAM)
    for x, w, label in ((46, 310, 'Search name, city or country'), (368, 220, 'Type: indoor / outdoor'),
                        (603, 95, 'Reset'), (724, 162, 'Apply filters')):
        field(page, x, 193, w, label)
    page.text((46, 243, 430, 30), '10 climbing areas · showing 3', 13, align='left')
    field(page, 690, 243, 196, 'Explore world map', CREAM)
    cards = (
        ('INDOOR GYM', 'Arkose Nation', '35 Rue des Grands Champs', 'Paris, France'),
        ('INDOOR GYM', 'The Castle Climbing Centre', 'Green Lanes, Stoke Newington', 'London, United Kingdom'),
        ('OUTDOOR AREA', 'Fontainebleau Forest', 'Fontainebleau Forest', 'Fontainebleau, France'),
    )
    for i, (kind, name, address, location) in enumerate(cards):
        x = 46 + i * 285
        page.rect((x, 293, 270, 226))
        for dy, label, size in ((15, kind, 12), (43, name, 16), (76, address, 14), (101, location, 14),
                                (136, '1 active route →', 14), (183, 'Show        Edit        Delete', 13)):
            page.text((x + 16, 293 + dy, 238, 24), label, size, dy == 43, 'left')
    page.finish()


def draw_routes(book, image):
    page = wireframe(book, 'wireframe-routes', 'Routes', 'Find your next climb by name, area, type, difficulty, profile or status.', 636, image)
    field(page, 724, 113, 162, '+ Add route', CREAM)
    filters = ('Name: search routes', 'Climbing area: all areas', 'Type: all types',
               'Difficulty: all grades', 'Profile: all profiles', 'Status: all statuses')
    for i, label in enumerate(filters):
        field(page, 46 + i % 3 * 285, 193 + i // 3 * 42, 270, label)
    page.text((46, 285, 350, 30), '12 routes · showing 3', 13, align='left')
    field(page, 606, 281, 100, 'Reset')
    field(page, 724, 281, 162, 'Apply filters', CREAM)
    widths = (161, 166, 72, 76, 80, 83, 202)
    rows = (('Name', 'Climbing area', 'Type', 'Difficulty', 'Profile', 'Status', 'Actions'),
            ('Bastille Dyno', 'Arkose Nation', 'Boulder', '6C+', 'Overhang', 'Active', 'Show   Edit   Delete'),
            ('Donau Corner', 'Kletterhalle Wien', 'Route', '6a', 'Slab', 'Active', 'Show   Edit   Delete'),
            ('Fontainebleau Traverse', 'Arkose Nation', 'Boulder', '7A', 'Slab', 'Retired', 'Show   Edit   Delete'))
    for i, row in enumerate(rows):
        x = 46
        y = 333 + i * 36
        for width, label in zip(widths, row):
            field(page, x, y, width, label, CREAM if i == 0 else WHITE, 12)
            x += width
    page.finish()


def draw_equipment(book, image):
    page = wireframe(book, 'wireframe-equipment', 'Equipment', 'Inspect indoor-gym inventory, availability and equipment details.', 1025, image)
    field(page, 698, 113, 188, '+ Add equipment', CREAM)
    field(page, 46, 193, 340, 'Indoor gym: all gyms')
    field(page, 401, 193, 340, 'Availability: all statuses')
    field(page, 768, 193, 118, 'Reset')
    page.text((46, 243, 420, 26), '10 items · 5 available · 3 borrowed · 2 maintenance', 13, align='left')
    field(page, 555, 240, 156, 'Apply filters')
    field(page, 724, 240, 162, 'My borrowing', CREAM)
    page.rect((46, 294, 347, 597))
    page.rect((412, 294, 474, 597))
    page.text((62, 302, 307, 30), 'Inventory · 10 items', 16, True, 'left')
    items = (('Climbing shoes', 'EU 38 · Available'), ('Harness', 'M · Available'), ('Helmet', 'M/L · Borrowed'),
             ('Belay device', 'One size · Borrowed'), ('Rope', '60 m · Maintenance'), ('Crash pad', '120 × 100 × 12 cm · Available'),
             ('Chalk bag', 'One size · Available'), ('Climbing shoes', 'EU 42 · Borrowed'), ('Harness', 'L · Available'), ('Helmet', 'L · Maintenance'))
    for i, (name, note) in enumerate(items):
        y = 337 + i * 51
        if i == 0:
            page.rect((62, y, 313, 47), CREAM)
        page.text((74, y, 285, 23), f'{i+1:02} · {name}', 14, align='left')
        page.text((74, y + 24, 285, 20), note, 12, align='left', color=MUTED)
    page.text((441, 320, 420, 24), 'SELECTED EQUIPMENT · #1', 12, align='left')
    page.text((441, 351, 420, 35), 'Climbing shoes', 24, True, 'left')
    page.text((441, 391, 420, 28), 'Arkose Nation', 16, align='left')
    field(page, 441, 433, 227, 'Available · Good condition', CREAM)
    details = (('Equipment ID', '1'), ('Indoor gym', 'Arkose Nation (ID 1)'), ('Size', 'EU 38'), ('Weight', '0.45 kg'),
               ('Condition', 'Good'), ('Current borrower', 'None'))
    for i, (key, value) in enumerate(details):
        y = 478 + 32 * i
        page.text((441, y, 170, 27), key, 13, align='left')
        page.text((628, y, 235, 27), value, 14, align='left')
    field(page, 441, 690, 205, 'Borrow equipment', CREAM)
    page.text((441, 732, 400, 23), 'Sign in to borrow this available item.', 13, align='left')
    page.text((441, 776, 400, 23), 'Show        Edit        Delete', 14, align='left')
    page.finish()


def gantt(book):
    source = check_output(['pdftotext', '-layout', GANTT_PDF, '-'], text=True)
    rows = re.findall(r'^(.*?)\s{2,}(Laura Moreno Maza|Taha Ezzahraoui|Mathis Poggi)\s+(\d+)\s+(\d+)\s*$', source, re.M)
    assert len(rows) == 32, 'The planned schedule should contain 32 tasks.'
    page = Page(book, 'gantt', 'Planned Gantt chart', (1055, 809), frame=False)
    navy = '#243040'
    owner_colors = {
        'Laura Moreno Maza': '#2563eb',
        'Taha Ezzahraoui': '#dc571f',
        'Mathis Poggi': '#12836d',
    }
    row_height = 24
    timeline_x, week_width = 622, 43
    columns = ((169, 'Task'), (410.5, 'Owner'), (520.5, 'Start week'), (587.5, 'End week'))
    page.rect((4, 6, 1047, 30), navy, None)
    for center, title in columns:
        page.text((center - 32, 7, 64, 30), title, 10, True, color=WHITE)
    for week in range(10):
        page.text((timeline_x - 1 + week * week_width, 7, week_width, 30),
                  f'W{week + 1}', 10, True, color=WHITE)

    for index, (task, owner, start, end) in enumerate(rows):
        y = 36 + row_height * index
        if index % 2 == 0:
            page.rect((4, y, 1047, row_height), '#f1f5f9', None)
        page.text((10, y + 1, 318, row_height), task.strip(), 10, align='left', color=navy)
        page.text((340, y + 1, 140, row_height), owner, 10, True, 'left', owner_colors[owner])
        for (center, _), week in zip(columns[2:], (start, end)):
            page.text((center - 30, y + 1, 60, row_height), week, 10, color=navy)
        start_week, end_week = int(start), int(end)
        bar_x = timeline_x + week_width * (start_week - 1)
        bar_width = week_width * (end_week - start_week + 1) - 2
        page.rect((bar_x, y + 3, bar_width, 18), owner_colors[owner], None)


def main():
    with TemporaryDirectory() as work:
        temporary = Path(work)
        book = Diagram(DIRECTORY / 'Component-Diagrams.drawio')
        files = components(book, temporary)
        run(['pdfunite', *files, temporary / 'Component-Diagrams.pdf'], check=True)
        (DIRECTORY / 'Component-Diagrams.pdf').write_bytes((temporary / 'Component-Diagrams.pdf').read_bytes())
        book.write()
        book = Diagram(DIRECTORY / 'Planning-and-Wireframes.drawio')
        gantt(book)
        files = [temporary / f'wireframe-{n}.pdf' for n in range(3)]
        for draw, image in zip((draw_areas, draw_routes, draw_equipment), files):
            draw(book, image)
        run(['pdfunite', GANTT_PDF, *files, temporary / 'Planning-and-Wireframes.pdf'], check=True)
        (DIRECTORY / 'Planning-and-Wireframes.pdf').write_bytes((temporary / 'Planning-and-Wireframes.pdf').read_bytes())
        book.write()


if __name__ == '__main__':
    main()
