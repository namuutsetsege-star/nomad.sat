"""Double-click with Python installed, or run python3 rebuild.py."""
from pathlib import Path
import os,runpy,sys
root=Path(__file__).resolve().parent
os.chdir(root)
sys.path.insert(0,str(root/'tools'))
try:
    runpy.run_path('tools/build.py')
    print('Бэлэн боллоо. Шинэ хувилбар dist хавтсанд байна.')
except Exception:
    import traceback
    traceback.print_exc()
    print('Алдаа гарлаа. Дээрх бодлогын дугаар болон файлыг шалгаарай.')
    if sys.platform=='win32':input('Enter')
    raise SystemExit(1)
if sys.platform=='win32':input('Enter')
