# Nomad SAT 3

## Нийтлэхэд бэлдэх

**Nomad-SAT-site.zip** бол серверт байршуулах багц. Задлаад доторх файлуудыг статик сайт дэмждэг серверийн үндсэн хавтсанд байрлуулна. Эхний түвшинд `index.html` байх ёстой. HTTPS идэвхжүүлж, гар утас болон компьютероос нүүр хуудас, бодлогын сан, жишиг шалгалт, офлайн таталтыг туршаарай. Сайтад бүртгэл, төлбөр, API түлхүүр шаардлагагүй.

**Nomad-SAT-project.zip** дотор эх код, өмнөх хувилбар, хяналтын хүснэгт, засварлагч, заавар бий. Энэ багцыг хувийн нөөцөд хадгалаарай. Агуулгаа засаж, дахин бүтээсний дараа зөвхөн шинэ `dist` хавтасны доторх файлуудыг серверт байрлуулна. Нийтлэхээсээ өмнө эх материалаа түгээх эрхтэй эсэхээ шалгаж, монгол хэлний найруулга, бодолт болон англи хэлний хариултыг багшаар хянуулаарай.

## Сурагчийн хэрэгслүүд

- **Бодлогын сан** дотор математикийн 723 бодлого, унших, бичих 417 асуулт бий. Ижил аргаар боддог, тоо эсвэл нөхцөл нь өөр дасгалууд багтсан.
- **Жишиг шалгалт** хэсэгт тус бүр 98 асуулттай долоон бүтэн хувилбар, тус бүр 44 бодлоготой математикийн дөрвөн хувилбар бий. Хувилбар хооронд асуултын дугаар давхцахгүй. Өмнө нь дасгал хийсэн бол танил асуулт таарч болно.
- Бүтэн шалгалтын эхний хоёр модуль тус бүр 32 минут үргэлжилнэ. 10 минутын завсарлага авсны дараа математикийн хоёр модульд тус бүр 35 минут зарцуулна. Шалгалтын хугацааг 50 хувиар сунгах сонголттой. Хариултаас хамаарч асуулт солигдохгүй. Дүнд зөв хариултын тоо, хувь, сэдэв бүрийн гүйцэтгэл гарна.
- **Дасгал** хэсэгт түвшин тогтоох 12 бодлого, 5 минутын хурдны сорил, хугацаагүй хүнд бодлогууд багтсан. **Алдааны дэвтэр** дотор тэмдэглэл бичиж, 1, 3, 7 хоногийн дараа давтана.
- **Үгийн карт** дотор математикийн 49, англи хэлний 87 үг, хэллэг бий. Картаа эргүүлж тайлбар, жишээг үзэх эсвэл үг, утгыг хооронд нь тааруулж тоглоорой. **Томьёоны сан** дотроос 16 сэдвийн томьёо, жишээг хайж болно.
- **Ctrl K** эсвэл **⌘ K** дарж хичээл, үг, бодлого хайна. Утаснаас томруулдаг шилний дүрсийг дарна. Хуанлиас шалгалтын огноог сонгоно. Ахиц, тэмдэглэл зөвхөн ашиглаж буй хөтөч дээр хадгалагдана.

## Files for maintainers

Upload the extracted contents of **Nomad-SAT-site.zip** to the web root, including the license notices. A static HTTPS host is sufficient. There is no build step for the supplied release. Keep **Nomad-SAT-project.zip** private. It includes the original archive, editable content, editor, test suite, standalone HTML and the same release folder under `dist/`. The signed-in preview adds owner-only file links which are omitted from the release.

- The test manifest lives in `content/forms.json`. Keep stable question IDs. The build checks the assignments, question types, overlap and Math domain counts. Run `python3 tools/forms.py` only to replace the numbered tests deliberately. A changed manifest can make old results incomparable.
- Edit flashcards in `content/english.txt` or `content/vocabulary.txt`, formulas in `content/formulas.txt`, reading hints in `content/reading-help.txt` and individual prompts and explanations in the question JSON files. The original migration also reads `content/context-words.txt`. A normal rebuild uses the editable questions. Preserve UTF-8 and the pipe separators in plain text files.
- The guided Reading and Writing view translates the question direction and provides a vocabulary list and a hint. It retains the English passage and answer choices. During exams, review tools stay hidden until submission. All scores are raw practice results. No official test material was imported from OnePrep.

## Эхлээд турших

**Nomad-SAT.html** файлыг Chrome эсвэл Edge хөтчөөр нээгээрэй. Интернэт, бүртгэл, түлхүүр шаардахгүй. Гар утсан дээр файлын урьдчилан харах цонх JavaScript ажиллуулахгүй байвал хөтчөөр нээнэ. Бүх хичээл, бодлого, үгийн сан, тооны машин энэ файлд бий. Хөтчөөс хамаарч локал файлын ахиц хадгалагдахгүй байж болно.

1. Нүүр хуудасны **Дасгал эхлэх** товчийг дарна.
2. Англи өгүүлбэрийн доорх орчуулга, **Үгийн тайлбар** болон **Санамж авах** хэсгийг үзнэ.
3. Хариултаа шалгуулна. Алдсан бол шалтгаанаа сонгоно. **Миний ахиц** хэсгээс эргэн харна.
4. **Дасгал → Бие даах** горимд шинэ бодлого бодно. **Шалгалт** горимд хугацаа дуусах хүртэл эсвэл бүх хэсгийг дуусгаж дүнгээ харах хүртэл тусламж гарч ирэхгүй.
5. **Desmos сургалт → Шугаман тэгшитгэл** хэсгийн жишээг нээнэ. Хоёр шулуун (3, 7) цэгт огтлолцож байгааг шалгана. Энэ нь Nomad тооны машин. Desmos руу орох холбоосыг зөвхөн интернэттэй үед ашиглана.

Сайтыг хөтчөөр HTTPS эсвэл localhost хаягаар ашиглах үед **Материал → Офлайн ашиглахаар татах** товчийг дарна. «Интернэтгүй үед ашиглахад бэлэн боллоо» гэсэн мэдэгдлийг хүлээнэ. Ингээд сүлжээгээ салгаж, хуудсаа шинэчлэн бодлого, тооны машин хоёроо туршаарай. Хөтчийн өгөгдлийг арилгахад ахиц болон татсан агуулга устаж болно.

## Агуулга засах богино заавар

1. Төслийн ZIP файлыг бүрэн задлаад эх хувиа нэг газар нөөцөлнө. **editor.html** файлыг хөтчөөр нээнэ. Энэ хуудас сонгосон файлыг зөвхөн таны төхөөрөмж дээр уншина.
2. Доорх хүснэгтээс хэрэгтэй файлаа сонгоно. Нэг бичлэгийг зассаны дараа **Засварыг оруулах** товчийг дарж дараагийн бичлэг рүү шилжинэ. «Багш хянасан» гэдгийг бодлогын нөхцөл, зөв хариу, бодолт, орчуулгыг хүн үнэхээр шалгасан үед сонгоно.
3. **Бүтэн файлыг татах** товчийг дараад татсан файлыг төслийн **content** хавтас дахь хуучин файлын оронд ижил нэрээр хадгална. Хөтчийн нэмсэн (1) зэрэг дагаврыг авна. Шалгаагүй нооргоо тусдаа хадгална.
4. Python 3.10 буюу түүнээс шинэ хувилбар суусан компьютерт **rebuild.py** файлыг ажиллуулна. Windows дээр `py rebuild.py`, macOS эсвэл Linux дээр `python3 rebuild.py` командыг төслийн хавтас дотроос өгч болно. Шалгалтад тэнцвэл **Nomad-SAT.html** болон **dist** шинэчлэгдэнэ. Алдаа гарвал заасан дугаартай бодлогыг засаж дахин ажиллуулна.
5. Шинэ **Nomad-SAT.html** файлыг нээж, бодлогын дугаараар хайна. Сонголт бүрийг туршиж, орчуулга, зөв хариу болон бодолтыг дахин нягтална. Зөвхөн **dist** хавтасны агуулга нь вэб серверт тавих зориулалттай. Сайтыг нийтлэх үйлдэл хийгдээгүй.

| Ажил | Файл эсвэл хавтас |
| --- | --- |
| Шинэ бодлого нэмэх | content/new.json → «Шинээр нэмэх». Дугаарыг custom-7 гэх мэт давхцахгүйгээр сонгоно. |
| Анхны сангийн түлхүүр, бодолт засах | content/math.json эсвэл content/reading.json. Дугаарыг өөрчилж болохгүй. |
| Орчуулга, санамж засах | Тухайн бодлогын талбарыг засна. Хоосон бол content/skills.txt дахь сэдвийн тайлбар үйлчилнэ. |
| Сурагчийн сонгосон хариултад тайлбар нэмэх | content/feedback.json дотор дугаар, сонгосон утгаар нь тохируулна. |
| Үг, жишээ нэмэх | content/vocabulary.txt. Үг, орчуулга, утга, жишээг дөрвөн талбарт бөглөнө. |
| Хичээл нэмэх | content/extra-lessons.json. Анхны хичээлүүд content/lessons.json дотор бий. |
| Графикийн хичээл | content/academy.txt. Тусгаарлагч нь босоо зураас. Бие даалт тус бүр тоон хариутай. |
| Дэлгэцийн бичвэр | content/ui.json дотор цэс, горим, мэдэгдэл бий. Бусад тогтмол хэллэгийг content/wording.json дотор эх бичвэрийг зүүн талд, шинэ хувилбарыг баруун талд тавьж өөрчилнө. |
| PDF нэмэх | Өөрийн эсвэл түгээх эрхтэй PDF-ээ web/files хавтсанд хуулна. Файлын нэр .pdf гэж төгсөнө. Дахин бэлтгэхэд Материал хэсэгт автоматаар харагдана. Том файл офлайн таталтын хэмжээг нэмнэ. |
| Хянах жагсаалт | reports/review.csv файлыг хүснэгтээр нээж review баганаас pending шүүнэ. Бичвэрээ content дотор засна. Хүснэгт дараагийн бэлтгэлээр дахин үүснэ. |

**Жишээ** — шинэ асуултын дугаар custom-7, сэдэв Linear equations, түвшин 1. “If 2x + 5 = 21, what is the value of x?” гэж бичнэ. «2x + 5 = 21 бол x хэд вэ?» гэж орчуулна. Сонголтуудыг 6, 8, 13, 16 гэж тусдаа мөрөөр оруулна. Зөв хариулт 8. Бодолтод «Хоёр талаас 5-ыг хасвал 2x = 16. Хоёрт хуваахад x = 8.» гэж бичнэ. Тоогоор хариулах асуултад сонголтыг хоосон орхино. Хүний шалгалтгүй шинэ гараар оруулсан бодлого бэлтгэлийн шалгалтаар зогсоно.

## Project notes

The ZIP contains the editable source, the exact original archive, the offline file and the ready-to-serve dist directory. No build is required to use the supplied version. A local server can be started with `python3 -m http.server 3000 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:3000/ in a browser. HTTPS or localhost is needed for the service worker. Serve JavaScript and SVG with their normal MIME types. Enable compression on the host if available. Close existing tabs after an update so the new offline cache can activate.

For a clean development install, use Node 22+, Python 3.10+ and `npm ci`. Run `npm run validate`, `npm run build`, `npm run lint`, `npm test`, and `npm run browser`. Browser checks require the package in tests/requirements.txt and Chromium. Use `python3 -m playwright install chromium` if no Chromium executable is available. The distributed package can rebuild with Python alone while its dist assets and original/data.json are present. Use UTF-8 for all files. On non-UTF-8 Windows systems use `py -X utf8 rebuild.py`.

The pinned original archive is the recovery copy. **npm run migrate overwrites migrated content**, including edits in math.json, reading.json, lessons.json, resources.json and aliases.json. Only run it in a separate working copy when regenerating the original baseline. It does not touch the new or supplemental lesson files. The archive includes the historical configuration. No old API key is loaded by the new site.

See reports/LOG.md for implementation notes, exact verification scope and unfinished review. Read reports/DESMOS.md before considering a future provider change. Keep the source archive, reports and editor private when hosting dist.
