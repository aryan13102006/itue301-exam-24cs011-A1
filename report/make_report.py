"""Create an honest PDF draft until live evidence can be captured."""
from pathlib import Path
import textwrap

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'output' / 'pdf' / '24cs011_SetA_Report.pdf'
WIDTH, HEIGHT = 595, 842


def esc(value):
    return value.replace('\\', '\\\\').replace('(', '\\(').replace(')', '\\)')


class Page:
    def __init__(self):
        self.commands = []
        self.y = 800

    def line(self, value, size=11, bold=False, color='0.09 0.17 0.27', indent=0):
        self.commands.append(f'{color} rg BT /F{2 if bold else 1} {size} Tf 45 {self.y} Td ({esc(value)}) Tj ET')
        self.y -= size + 8

    def paragraph(self, value):
        for line in textwrap.wrap(value, 93):
            self.line(line)
        self.y -= 5

    def heading(self, value):
        self.y -= 12
        self.line(value, 16, True, '0.07 0.31 0.53')

    def slot(self, value, height=64):
        bottom = self.y - height
        self.commands.append(f'0.52 0.64 0.75 RG 1.2 w 45 {bottom} 505 {height} re S')
        for idx, line in enumerate(textwrap.wrap(value, 75)):
            self.commands.append(f'0.33 0.41 0.50 rg BT /F1 10 Tf 56 {self.y - 20 - idx * 14} Td ({esc(line)}) Tj ET')
        self.y = bottom - 14


pages = [Page() for _ in range(3)]
p = pages[0]
p.line('SwiftParcel Courier Booking & Tracking System', 21, True)
p.line('ITUE301 Set A  |  Roll 24cs011  |  Batch A1  |  8 December 2026', 10)
p.y -= 10
p.line('DRAFT - NOT READY FOR SUBMISSION', 15, True, '0.66 0.06 0.13')
p.paragraph('Genuine screenshots and measurements are still required. The source repository contains the React frontend and Express/Mongoose backend.')
p.heading('1. Frontend and lazy loading')
p.slot('Insert genuine screenshot: MyParcelsPage with ParcelCards, status badges and filter.')
p.line('Before lazy loading: pending measured main JS bundle size.')
p.line('After lazy loading: pending measured main JS bundle size.')
p.slot('Insert genuine screenshot: Vite build output showing a separate AgentPanel chunk.')
p.slot('Insert genuine screenshot: DevTools Network under Slow 3G, AgentPanel chunk fetched on /agent.')

p = pages[1]
p.heading('2. REST API and database validation')
p.slot('Insert genuine screenshot: Postman POST /api/v1/parcels returning 201 and a tracking ID.')
p.slot('Insert genuine screenshot: Postman showing a 400 validation or 409 duplicate response.')
p.slot('Insert genuine screenshot: MongoDB Compass or Atlas showing a saved Parcel document.')
p.paragraph('Richardson maturity: Level 2. Resource URLs, HTTP methods and status codes are used. Hypermedia links are not provided.')
p.heading('3. Cache response times')
for line in ('Sample       MISS (ms)       HIT (ms)', '1                 Pending          Pending', '2                 Pending          Pending', '3                 Pending          Pending', 'Average      Pending          Pending'):
    p.line(line, 11, line.startswith('Sample'))
p.slot('Insert genuine screenshot: Postman headers showing X-Cache: MISS followed by X-Cache: HIT.')
p.paragraph('Interpret the measured average difference after recording three MISS and three HIT responses.')

p = pages[2]
p.heading('4. Asynchronous event evidence')
p.slot('Insert genuine screenshot: POST requestLogger 201 line before [NOTIFY] done, with timestamps.', 90)
p.heading('5. Scaling analysis')
p.paragraph('Three backend instances each hold separate node-cache entries. A hub update on one cannot invalidate the other two. Replace it with a shared Redis cache.')
p.paragraph('In-process EventEmitter notifications can be lost on restart and cannot be shared across instances. Use a durable queue and separate workers. API instances then keep no durable state in process, supporting stateless scaling behind a load balancer.')
p.y -= 20
p.line('Submission checklist', 14, True)
p.paragraph('Replace all placeholders with actual screenshots and values. Publish the public repository itue301-exam-24cs011-A1, record the final commit SHA, and submit both the link and this completed PDF through the faculty form.')

objects = [None]
def add(data):
    objects.append(data)
    return len(objects) - 1

font_regular = add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
font_bold = add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')
page_ids = []
for page in pages:
    stream = ('\n'.join(page.commands)).encode('latin-1')
    content_id = add(b'<< /Length ' + str(len(stream)).encode() + b' >>\nstream\n' + stream + b'\nendstream')
    page_ids.append(add(f'<< /Type /Page /Parent PARENT /MediaBox [0 0 {WIDTH} {HEIGHT}] /Resources << /Font << /F1 {font_regular} 0 R /F2 {font_bold} 0 R >> >> /Contents {content_id} 0 R >>'.encode()))
pages_id = add(('<< /Type /Pages /Kids [' + ' '.join(f'{num} 0 R' for num in page_ids) + f'] /Count {len(page_ids)} >>').encode())
for num in page_ids:
    objects[num] = objects[num].replace(b'PARENT', f'{pages_id} 0 R'.encode())
catalog_id = add(f'<< /Type /Catalog /Pages {pages_id} 0 R >>'.encode())

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with OUTPUT.open('wb') as handle:
    handle.write(b'%PDF-1.4\n')
    offsets = [0]
    for num, data in enumerate(objects[1:], 1):
        offsets.append(handle.tell())
        handle.write(f'{num} 0 obj\n'.encode() + data + b'\nendobj\n')
    xref = handle.tell()
    handle.write(f'xref\n0 {len(objects)}\n0000000000 65535 f \n'.encode())
    for offset in offsets[1:]:
        handle.write(f'{offset:010d} 00000 n \n'.encode())
    handle.write(f'trailer\n<< /Size {len(objects)} /Root {catalog_id} 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode())
print(OUTPUT)
