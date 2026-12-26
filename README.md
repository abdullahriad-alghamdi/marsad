# <img src="public/icon.svg" width="32" height="32" alt="Marsad icon" /> مرصد (Marsad)

**[العربية](#arabic)** | **[English](#english)**

الأقسام: [لماذا بنيته؟](#why-ar) · [ما الذي يقدّمه](#features-ar) · [التقنيات](#tech-ar) · [لقطات الواجهة](#screenshots)

Sections: [Why I built it](#why-en) · [What it does](#features-en) · [Tech stack](#tech-en) · [Screenshots](#screenshots)

<a id="screenshots"></a>

## Screenshots / لقطات من الواجهة

### Light mode

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/main-interface.png" width="260" alt="Main interface" /><br/><sub>Main interface / الواجهة الرئيسية</sub></td>
    <td align="center"><img src="docs/screenshots/visitor-and-summary.png" width="260" alt="Visitor registration and daily summary" /><br/><sub>Visitors &amp; daily summary / تسجيل الزوار وملخص اليوم</sub></td>
    <td align="center"><img src="docs/screenshots/daily-report.png" width="260" alt="Daily report" /><br/><sub>Daily report / التقرير اليومي</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/links.png" width="260" alt="Important links" /><br/><sub>Important links / الروابط المهمة</sub></td>
    <td align="center"><img src="docs/screenshots/session-history.png" width="260" alt="Saved session history" /><br/><sub>Session history / سجل الجلسات المحفوظة</sub></td>
    <td></td>
  </tr>
</table>

### Dark mode

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/main-interface-dark.png" width="260" alt="Main interface dark" /><br/><sub>Main interface / الواجهة الرئيسية</sub></td>
    <td align="center"><img src="docs/screenshots/visitor-registration-dark.png" width="260" alt="Visitor registration dark" /><br/><sub>Visitor registration / تسجيل الزوار حسب الدولة</sub></td>
    <td align="center"><img src="docs/screenshots/daily-summary-dark.png" width="260" alt="Daily summary dark" /><br/><sub>Daily summary / ملخص اليوم</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/daily-report-dark.png" width="260" alt="Daily report dark" /><br/><sub>Daily report / التقرير اليومي</sub></td>
    <td align="center"><img src="docs/screenshots/links-dark.png" width="260" alt="Important links dark" /><br/><sub>Important links / الروابط المهمة</sub></td>
    <td align="center"><img src="docs/screenshots/session-history-dark.png" width="260" alt="Session history dark" /><br/><sub>Session history / سجل الجلسات المحفوظة</sub></td>
  </tr>
</table>

---

<a id="english"></a>

<div dir="ltr">

## English

**Marsad** (Arabic for "observatory") is an Arabic web dashboard I built to track visitors and daily operational tasks by shift (night, morning, evening), keep daily records, and generate reports in one place.

<a id="why-en"></a>

### Why I built it

I built Marsad from a real need during my work at King Fahd International Airport in Dammam, in a busy operational environment. Visitor counts by country, shift notes, and service statistics were recorded manually or scattered across files and links, which slowed down daily reporting and reviewing past days.

I built Marsad to bring these tasks into one interface that reduces manual errors and shortens documentation and handover time between shifts.

<a id="features-en"></a>

### What it does

- **Visitor registration by country:** A quick counter per country with automatic shift totals.
- **Daily summary:** Key metrics in one screen (visitors, concierge, ratings, maps, moment of the day).
- **Daily report & digital signature:** A ready-to-fill report form with export and digital signature.
- **Saved session history:** Day-by-day records with filtering and review of past shifts.
- **Important links:** Categorized links for quick access to frequently used tools and forms.
- **Responsive Arabic UI:** Supports light and dark mode, and works on mobile and desktop.

<a id="tech-en"></a>

### Tech stack

- **Frontend:** React + TypeScript + Vite
- **State management:** Redux Toolkit
- **Database & sync:** Firebase Realtime Database
- **Images:** Cloudinary
- **Styling:** SCSS

</div>

---

<a id="arabic"></a>

<div dir="rtl">

## العربية

لوحة عربية أتابع بها الزوار والمهام التشغيلية حسب المناوبة (ليل، صباح، مساء)، مع حفظ السجل وإصدار التقارير اليومية.

<a id="why-ar"></a>

### لماذا بنيته؟

بدأ «مرصد» من حاجة فعلية أثناء عملي في مطار الملك فهد الدولي بالدمام، في بيئة تشغيلية مزدحمة: أعداد الزوار حسب الدولة، وملاحظات المناوبة، وإحصاءات الخدمات كانت تُسجَّل يدويًا أو تتفرّق بين ملفات وروابط متباعدة. هذا كان يبطّئ إعداد التقرير اليومي ومراجعة الأيام السابقة.

بنيت «مرصد» ليجمع هذه المهام في واجهة واحدة تقلّل الأخطاء اليدوية وتختصر وقت التوثيق والتسليم بين المناوبات.

<a id="features-ar"></a>

### ما الذي يقدّمه

- **تسجيل الزوار حسب الدولة:** عدّاد سريع لكل دولة مع حساب تلقائي لإجمالي المناوبة.
- **ملخص اليوم:** يعرض أهم المؤشرات في شاشة واحدة (الزوار، الكونسيرج، التقييمات، الخرائط، ولحظة اليوم).
- **التقرير اليومي والتوقيع الرقمي:** نموذج جاهز للتعبئة والتصدير مع توقيع رقمي.
- **سجل الجلسات المحفوظة:** يحفظ السجلات يومًا بيوم، مع فلترة ومراجعة للأيام والمناوبات السابقة.
- **الروابط المهمة:** روابط مرتّبة حسب التصنيف للوصول السريع إلى الأدوات والنماذج المتكررة.
- **واجهة عربية متجاوبة:** تدعم الوضع الفاتح والداكن، وتعمل على الجوال والحاسوب.

<a id="tech-ar"></a>

### التقنيات المستخدمة

- **الواجهة:** React + TypeScript + Vite
- **إدارة الحالة:** Redux Toolkit
- **قاعدة البيانات والمزامنة:** Firebase Realtime Database
- **الصور:** Cloudinary
- **التنسيق:** SCSS

</div>
