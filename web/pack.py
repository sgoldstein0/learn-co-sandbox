"""Build the offline range using only the Python standard library."""
from pathlib import Path
import json
from packet import decode

root = Path(__file__).resolve().parent
src = root / 'src'
data = json.dumps(decode((root / 'range.fdy').read_bytes()), separators=(',', ':'))
engine = '\n'.join((src / f'{name}.js').read_text(encoding='utf8')
                   for name in ('core', 'light', 'basin', 'walker', 'main'))
if '</script' in engine.lower():
    raise ValueError('unexpected closing tag')
page = (src / 'index.html').read_text(encoding='utf8')
if page.count('__DATA__') != 1 or page.count('__ENGINE__') != 1:
    raise ValueError('invalid template')
body = page.replace('__DATA__', data).replace('__ENGINE__', engine).encode('utf8')
out = root.parent / 'build' / 'Foundry.html'
out.parent.mkdir(exist_ok=True)
out.write_bytes(body)
print(f'{out.name}  {len(body)} bytes')
