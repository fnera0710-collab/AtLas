"""Build the offline release with exactly the same code as the hosted project."""
from pathlib import Path
import re
p=Path(__file__).resolve().parent.parent/'public'
s=(p/'index.html').read_text(encoding='utf8')
s=re.sub(r'<link rel="stylesheet" href="style\.css[^"]*">',lambda _: '<style>'+(p/'style.css').read_text(encoding='utf8')+'</style>',s)
s=re.sub(r'<script src="([\w.-]+\.js)[^"]*"></script>',lambda m:'<script>\n'+(p/m[1]).read_text(encoding='utf8')+'\n</script>',s)
assert '<script src=' not in s and 'rel="stylesheet"' not in s
Path('Atlas-1.3.1.html').write_text(s,encoding='utf8')
