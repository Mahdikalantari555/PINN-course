# سند جامع طراحی و پیاده‌سازی مدل فیزیک‌مبنا (PINN / PISSM) برای پایش تنش نیشکر خوزستان

**محدوده پژوهش (RoI):** واحد کشت و صنعت نیشکر امیرکبیر، خوزستان (حدود ۱۴٬۰۰۰ هکتار، اقلیم نیمه‌خشک، آبیاری جویچه‌ای، کشت گیاهچه و چرخه‌های راتون `R1–R7`، شوری خاک ناحیه ریشه `1.7–8.0 dS/m`)  
**پشتوانه علمی اصلی:** مجموعه پژوهش‌های استاد راهنما **دکتر سعید حمزه** (۲۰۱۳، ۲۰۱۶، ۲۰۱۷، ۲۰۲۳)، مطالعات هم‌منطقه امیرکبیر (ویسی ۲۰۲۳، زراعتی‌پور ۲۰۲۵/۲۰۲۶، مطلق ۲۰۲۶a/b) و معماری‌های فیزیک‌مبنای ریپوی `PINN` و `thesis_research` (`PISSM`، `AgriPINN`، `DMC-MTL`، `DifferLand`، `SAFY-Sugar`، `PROSAIL-VAE`، `Miranda 2025`، `Paciolla 2025`).

---

## ۱. چکیده اجرایی و ایده محوری پیاده‌سازی

در مزارع نیشکر امیرکبیر خوزستان، نزدیک به **۶۸٪ واریانس شکاف عملکرد** (از زیر ۴۰ تا بالای ۱۳۰ تن در هکتار تحت مدیریت ظاهراً یکسان) ناشی از **تنش آبی (۴۰٫۶٪)**، **شوری خاک (۲۷٫۱٪)** و **اثر هم‌افزایی مخرب آب × شوری × سن راتون (۹٫۰٪)** است (*Motlagh et al., 2026a*).  
چالش اصلی سنجش از دور این منطقه در **سه گلوگاه علمی** خلاصه می‌شود که یادگیری عمیق جعبه‌سیاه (Pure ML/DL) به تنهایی از پس آن‌ها برنمی‌آید:

1. **اختلاط طیفی در تک‌تاریخ (Hamzeh et al., 2013, 2016):** شوری خاک (فشار اسمزی) و کم‌آبی (فشار ماتریک) هر دو با بسته‌شدن روزنه، دمای تاج را بالا و سبزینگی/رطوبت را پایین می‌آورند؛ پس در یک تک‌تصویر ماهواره‌ای با هم قاطی (`Confounded`) می‌شوند و فقط در **بُعد زمان** و از طریق **مدل دینامیک رشد و بیلان آب** تفکیک‌پذیرند.
2. **هم‌ارزی و سوگیری سن راتون (Veysi & Hamzeh, 2017; PISSM D1):** افت رشد در راتون‌های پیر (`R3–R7`) یا تغییر مقیاس `CWSI` با بسته شدن تاج و سن راتون باعث می‌شود یک پارامتر آزاد رشد ($\kappa$) اثر شوری مزمن خاک را «ببلعد» (`Equifinality Trap D1`).
3. **کمبود برچسب میدانی، ناهم‌زمانی ماهواره‌ای و شکست تعمیم بین‌سالی (LOYO):** داده‌های زمینی (`ECe`، `VWC`، `LAI/LSM/LCC/LNC`) گران و محدودند، گذرهای Landsat (`۱۶ روز`) و Sentinel-2 (`۵ روز`) ناهم‌زمان و همراه با شکاف ابری/گردوغبار تابستان‌اند، و شبکه‌های داده‌محور در سال‌های خشک دیده‌نشده (`LOYO`) و امواج گرمای تیرماه (`>45°C`) دچار خطای شدید و نقض قوانین فیزیکی ($ET_a > ET_x$) می‌شوند.

**راه‌حل پیشنهادی:** به‌جای «PINN کلاسیک با قید نرم شکننده» (که در ریپوی `PINN` به تله ناپدیدشدن زیان فیزیکی `E4 ≤ 0.2%` منجر شد)، از یک **مدل حالت-فضای پیوسته-زمانِ فیزیک‌ساختاری (Frugal Structural PINN / PISSM)** با الهام مستقیم از سه پژوهش دکتر حمزه و حاجب استفاده می‌کنیم که هم‌زمان:
- با **کمترین نیاز به برچسب روزانه** (خودنظارتی روی سری زمانی واقعی ماهواره + هواشناسی)،
- با **تفکیک دو مقیاس زمانی تنش** ($K_s$ سریع آبیاری × $m_t$ کند شوری)،
- و با **ساختار چندخروجی سبک و منظم‌شده** (*Hajeb & Hamzeh, 2023*) قابل اجرا روی **CPU** یا تک-GPU باشد.

---

## ۲. ماتریس کامل داده‌های مورد نیاز برای آموزش و اعتبارسنجی

در پارادایم PINN، داده‌ها به دو دسته کاملاً مجزا تقسیم می‌شوند: **(الف) داده‌های ورودی و مشاهدات پیوسته/ناهم‌زمان برای آموزش بدون برچسب سنگین** و **(ب) برچسب‌های میدانی محدود برای کالیبراسیون سبک یا اعتبارسنجی مستقل ضد-دایره‌ای**.

### جدول ۱: لایه‌های داده و نقش دقیق هر یک در پیاده‌سازی

| لایه داده | منبع و بسامد زمانی | متغیرها و باندهای کلیدی | نقش در مدل PINN/PISSM | پشتوانه پژوهشی |
| :--- | :--- | :--- | :--- | :--- |
| **۱. سری زمانی اپتیکال (S30)** | **Sentinel-2 (HLS S30)**<br>هر ~۵ روز (نامنظم پس از ماسک ابر) | باندهای **Red-Edge (B5, B6, B7, B8A)**، **SWIR1/2 (B11, B12)**، Red، NIR، Blue و شاخص‌های `SAVI`, `EVI2`, `NDMI`, `NDRE`, `SWSI`, `Vogelmann` | ورودی مشاهدات `L_data` برای حالت پوشش تاج $B_{p,t}$ و/یا بازیابی هم‌زمان `{LAI, LSM, LCC, LNC}` و تشخیص جهت تنش | *Hamzeh 2016* (Red-Edge/SWSI)<br>*Hajeb & Hamzeh 2023* (S2 Bands)<br>*Zoratipour 2026* (SWIR) |
| **۲. سری زمانی حرارتی (L30)** | **Landsat 8/9 (HLS L30)**<br>هر ~۱۶ روز (نامنظم) | باند حرارتی **LWIR11 (`LST`)** + تبدیل به $T_c$ و **$CWSI_{\text{sat}}$** (الگوریتم پیکسل گرم/سرد یا Idso اصلاح‌شده) و $\Delta T = T_c - T_a$ | تأمین سیگنال سریع تنش آبی در `L_obs` (بدون ورود LST به ورودی مدل هنگام تست مستقل ET/CWSI!) + شرط وتوی ابر سرد $V^{\text{cloud}}$ | *Veysi & Hamzeh 2017* (`CWSI_sat`)<br>*Veysi 2023* ($K_s$)<br>*Zoratipour 2025/2026* |
| **۳. رادار مقاوم به ابر (SAR)** *(اختیاری/تقویتی)* | **Sentinel-1 GRD (IW)**<br>هر ۶ تا ۱۲ روز | پس‌پراکندگی **VV, VH** و نسبت `VH/VV`، `RVI` | پل‌زدن از روی شکاف‌های طولانی ابری و گردوغبار تابستان خوزستان و ردیابی رطوبت ساقه/خاک سطحی | *Research/25* · تکمیل‌کننده سری نوری در شکاف تیرماه |
| **۴. اقلیم و هواشناسی پیوسته** | **ERA5-Land + ایستگاه هواشناسی محلی امیرکبیر**<br>**روزانه (بدون خلا)** | $T_{\min}, T_{\max}, T_{\text{mean}}$، **$ET_0$ (FAO-56)**، تابش کل $R_g$ / `PAR`، کمبود فشار بخار **`VPD`**، بارش $P$ | تغذیه **نقاط کالوکیشن روزانه `L_PDE`**، محاسبه `AGDD`، تابع دمای کاردینال Keating (`9, 32, 45 °C`) و پیشین بیلان آب FAO-56 | *PISSM (§2)* · *SAFY-Sugar* · *AgriPINN* · *Veysi 2023* |
| **۵. لایه ساختاری مزرعه** | **GIS کشت و صنعت امیرکبیر**<br>فصلی / ایستا | مرز پلیگون مزارع، **سن چرخه (`Plant, R1–R7`)**، **رقم نیشکر (Cultivar)**، تاریخ شروع فصل (کاشت/برش)، بافت خاک و *(در صورت وجود)* نوبت‌های آبیاری جویچه‌ای | مهار تله هم‌ارزی `D1` از طریق پارامتر علّی ظرفیت راتون $\alpha_{f,c} \in [0.65, 1.35]$ و بررسی واکنش سریع $K_s$ به نوبت آبیاری | *Veysi & Hamzeh 2017*<br>*Hajeb 2023* (۵ رقم، ۷ سن راتون) |
| **۶. برچسب‌های میدانی (شوری)** | نمونه‌برداری خاک امیرکبیر<br>تک‌فصلی / نقطه‌ای | **هدایت الکتریکی خاک $EC_e$ (`dS/m`)** در عمق ریشه **`0–90 cm`** + *(در صورت وجود)* عمق و شوری آب زیرزمینی از **چاهک‌های مشاهده** | **داور مستقل** برای اعتبارسنجی متغیر پنهان شوری کند $m_t$ (یا کالیبراسیون سبک رابطه Maas–Hoffman) | *Hamzeh et al. (2013, 2016)*<br>*Motlagh et al. (2026a)* (۱۲۸ چاهک) |
| **۷. برچسب‌های میدانی (آب و بیوفیزیک)** | کارزارهای میدانی هم‌زمان با گذر ماهواره | **برای شاخه آب:** رطوبت خاک/گیاه **`VWC` (`0–90 cm`)**، دماسنج **`IRT` (`CWSI`)**، یا `ETa` مستقل<br>**برای شاخه حاجب:** **`LAI`, `LSM`, `LCC`, `LNC`** (~۱۳۶ نمونه متعادل روی ارقام و راتون‌ها) | آموزش یا کالیبراسیون سر چندخروجی *BRANN-like* (در شاخه حاجب) و راستی‌آزمایی مستقل تفکیک تنش آبی سریع از شوری | *Hajeb & Hamzeh (2023)*<br>*Veysi & Hamzeh (2017)*<br>*Zoratipour (2025/2026)* |
| **۸. عملکرد نهایی برداشت** | رکورد تناژ برداشت مزرعه امیرکبیر<br>انتهای فصل (سالانه) | **عملکرد ساقه تر (`Ton/ha`)** در چند سال زراعی (شامل سال‌های عادی و خشک) | آزمون پیامد نهایی زراعی (هم‌بستگی انتگرال رشد و کسری تعرق در پنجره بحرانی جولای–سپتامبر) و تست **`LOYO`** | *Motlagh et al. (2026a,b)* (۳۳۶ مزرعه، $K_y$ ده روزه) |

> **نکته کلیدی درباره حداقل داده‌های لازم برای شروع پیاده‌سازی:**
> برای اجرای نسخه هسته‌ای مدل (`PISSM / DifferLand-Style`) حتی **پیش از گردآوری برچسب‌های جدید میدانی**، تنها **ردیف‌های ۱، ۲، ۴ و ۵** (یعنی Sentinel-2 + Landsat 8/9 + ERA5-Land + نقشه پلیگون و سن راتون مزارع) برای آموزش پیوسته-زمان کافی هستند. ردیف‌های **۶ تا ۸** برای **اعتبارسنجی علمی و دفاع از جداسازی شوری، آب و بیوفیزیک** ضروری می‌شوند.

---

## ۳. نگاشت دقیق پژوهش‌های دکتر حمزه و حاجب به اجزای معماری PINN

جدول زیر نشان می‌دهد هر یافته تجربی استاد راهنما چگونه به‌صورت یک **قید ریاضی یا انتخاب معماری** مستقیماً وارد مدل می‌شود (و چرا حذف هرکدام خطای سیستماتیک ایجاد می‌کند):

### الف) از *Hamzeh et al. (2013, 2016)* → تفکیک دو مقیاس زمانی تنش ($K_s \times m_t$)
* **یافته تجربی:** در مزارع خوزستان، شاخص‌های ابرطیفی Hyperion (`SWSI` و لبه قرمز Vogelmann) به `RMSE ≈ 1.14–1.17 dS/m` و Landsat به دقت طبقه‌بندی `84.84% (κ=0.77)` می‌رسند، اما در یک تصویر منفرد، شوری و کم‌آبی هم‌زمان روزنه را می‌بندند و قابل تفکیک کامل نیستند.
* **ترجمه به PINN:** به‌جای یک متغیر تنش تک‌بعدی $s_{p,t}$، عامل تنش به‌صورت حاصل‌ضرب دو فرآیند با **مقیاس زمانی و مکانی متفاوت** تعریف می‌شود:
  $$1 - s_{p,t} = K_s(D_t) \cdot m_{p,t}$$
  * **$K_s(D_t) \in [0, 1]$ (مولفه سریع آبیاری و اتمسفر):** یک تابع کم‌حجم و یکنوا (*DifferLand*, Fang & Gentine 2024) بر حسب تخلیه رطوبت ناحیه ریشه $D_t$ در چرخه آبیاری جویچه‌ای (۶ تا ۲۲ روز) که با هر نوبت آبیاری بازیابی می‌شود.
  * **$m_{p,t} \in [0.35, 1]$ (مولفه کند شوری و محدودیت ادافیک):** پارامتر پنهان آهسته‌تغییر در طول فصل با واریانس گام زمانی بسیار کوچک و **منظم‌سازی هموارساز درون‌مزرعه‌ای** (منعکس‌کننده پیوستگی مکانی شوری خاک و عمق سفره آب زیرزمینی، هم‌سو با *Paciolla 2025*).

### ب) از *Veysi, Naseri, Hamzeh & Bartholomeus (2017)* و *Zoratipour (2025, 2026)* → گره‌زدن `CWSI` و سن راتون به فیزیک
* **یافته تجربی:** `CWSI` ماهواره‌ای مبتنی بر پیکسل گرم/سرد (`Landsat-8 TIR`) با آب گیاه (`VWC`) همبستگی قوی دارد (`R² = 0.42–0.78`)، اما همبستگی به **بسته شدن تاج** و **سن راتون (`Plant` تا `R3+`)** وابسته است و پیکسل گرم/سرد بین تاریخ‌ها نسبی است. همچنین *Zoratipour (2026)* آستانه آبیاری `CWSI = 0.40–0.50`، همبستگی بیشینه با عمق `0–90 cm` و پنجره بحرانی **جولای–سپتامبر** را تثبیت کرد.
* **ترجمه به PINN:**
  1. افزودن ضریب ظرفیت علّی راتون **$\alpha_{f,c} \in [0.65, 1.35]$** به معادله نرخ رشد، وابسته به سن چرخه ثبت‌شده در شروع فصل (نه نگاه به آینده!) تا افت طبیعی راتون‌های پیر به حساب شوری یا کم‌آبی نوشته نشود.
  2. استفاده از **$CWSI_{\text{sat}}$** در عملگر مشاهده حرارتی مشروط به میزان پوشش تاج $B_{p,t}$ (وزن‌دهی کمتر زمانی که پوشش تاج هنوز باز است و خاک لخت روی LST اثر می‌گذارد) به‌همراه هم‌خوانی متقابل با باند **SWIR** سنتینل-۲.

### ج) از *Hajeb, Hamzeh et al. (2023)* → سرِ بازیابی چندمتغیره سبک و منظم‌شده
* **یافته تجربی:** در ۱۴٬۰۰۰ هکتار کشت و صنعت امیرکبیر (۱۳۶ نمونه، ۵ رقم، ۷ سن راتون)، یک شبکه سبک **BRANN** (۱ لایه پنهان با ۴ نورون + منظم‌سازی بیزی) توانست هم‌زمان چهار متغیر **LAI** (`RMSE = 0.48`), **LSM** (`2.36%`), **LCC** (`5.85 μg/cm²`) و **LNC** (`0.23%`) را بهتر از شبکه‌های تک‌خروجی و شبکه‌های عمیق سنگین بازیابی کند.
* **ترجمه به PINN:**
  1. به‌جای شبکه‌های سنگین پرپارامتر (مثل ConvLSTM/Transformer سنگین که روی داده محدود مزرعه دچار `Overfitting` و `Equifinality` می‌شوند)، از **معماری کم‌حجم چندوظیفه‌ای (Frugal Multi-Output Head)** روی یک **بردار حالت مشترک تاج** استفاده می‌شود (هم‌راستا با اصل *DifferLand* و *NeuralCrop*).
  2. اضافه کردن بخش **مشاهده چندخروجی منظم‌شده با پیشین ملایم بیزی/KL** (الهام از *BRANN* حاجب + *PROSAIL-VAE* زرا 2024) هنگام وجود نمونه‌های محدود بیوفیزیکی در امیرکبیر.

---

## ۴. فرمول‌بندی کامل مدل پیشنهادی (PISSM-Khuzestan + Structural Constraints)

### ۴.۱. بردار حالت پیوسته-زمان و معادله رشد کاردینال نیشکر
وضعیت هر پیکسل/مزرعه در روز $t$ با سه حالت بی‌بعد و تفسیرپذیر نمایش داده می‌شود:
$$\mathbf{x}_{p,t} = \big[B_{p,t},\; \phi_{p,t},\; s_{p,t}\big], \qquad B_{p,t} \in [0, 1],\; \phi_{p,t} = \mathrm{AGDD}_t,\; s_{p,t} \in [0, 1]$$

دینامیک پیوسته-زمان پوشش/شادابی تاج $B_{p,t}$:
$$\frac{dB_p}{dt} = \kappa_{\text{shared}} \cdot \alpha_{f,c}(t) \cdot f_T(T_t) \cdot f_W(\mathrm{VPD}_t) \cdot \big(K_s(D_{p,t})\cdot m_{p,t}\big) \cdot B_{p,t}(1 - B_{p,t}) - \gamma_{\text{sen}}\,\sigma\!\left(\frac{\phi_{p,t} - \phi_{\text{sen}}}{w_{\text{sen}}}\right)B_{p,t}$$

که در آن:
- **تابع دمای کاردینال نیشکر (Keating / APSIM):** $T_{\text{base}} = 9^\circ\text{C}$، $T_{\text{opt}} = 32^\circ\text{C}$، $T_{\text{ceil}} = 45^\circ\text{C}$؛ مانع می‌شود افت فتوسنتز در گرمای ۴۷ درجه اهواز به غلط کم‌آبی فرض شود.
- **محافظ رسیدگی ($\gamma_{\text{sen}}$):** با عبور ساعت حرارتی تجمعی $\phi_{p,t}$ از آستانه رسیدگی ($\sim 4950\;\text{GDD}$)، زردشدن طبیعی پیش از برداشت به‌صورت فیزیکی مدل می‌شود تا هشدار کاذب تنش ندهد.

### ۴.۲. مدیریت شکاف ابری و داده‌های ناهم‌زمان با فرآیند Ornstein–Uhlenbeck (OU)
در فواصل نامنظم $\Delta t_k = t_k - t_{k-1}$ بین دو گذر بدون ابر S30 یا L30، **هیچ درون‌یابی مصنوعی پیکسلی انجام نمی‌شود**؛ بلکه تنش پنهان در زمان پیوسته با معادله دقیق OU تکامل می‌یابد:
$$s_{p, t_k^-} = e^{-\Delta t_k/\tau_s} s_{p, t_{k-1}} + \left(1 - e^{-\Delta t_k/\tau_s}\right) s^{\text{prior}}_{p, t_k} + \eta_{s,k}, \qquad \mathrm{Var}(\eta_{s,k}) = \sigma_{s,\infty}^2 \left(1 - e^{-2\Delta t_k/\tau_s}\right)$$

* مزیت حیاتی در خوزستان: وقتی شکاف گردوغبار تیرماه ۲۰ روز طول می‌کشد، پیشین $s^{\text{prior}}$ از روی `ERA5 VPD/ET0` مسیر را هدایت می‌کند و عدم‌قطعیت به‌جای انفجار، در سقف $\sigma_{s,\infty}^2$ اشباع می‌شود.

### ۴.۳. قیدهای سخت معماری (Hard Constraints) به جای جریمه نرم شکننده
بر پایه یافته‌های *DMC-MTL (Solow 2026)*، *Miranda (2025)* و *Senti (2026)*، قیدهای زیر مستقیماً در لایه خروجی شبکه گنجانده می‌شوند تا **نرخ نقض فیزیک دقیقاً صفر** شود:
1. **سقف تبخیر-تعرق واقعی FAO-56:**
   $$\widehat{ET}_{a,t} = K_s(D_t) \cdot K_c^{\text{local}}(B_t) \cdot ET_{0,t}, \qquad 0 \le \widehat{ET}_{a,t} \le ET_{x,t}$$
   با کالیبراسیون محلی $K_c^{\text{local}}$ (که طبق *Veysi 2023* در امیرکبیر ۱۲ تا ۱۸٪ بالاتر از جدول استاندارد FAO است).
2. **ضریب حساسیت عملکرد متغیر با فنولوژی $K_y(t)$:** بر پایه *Motlagh (2026b)* و *Miranda (2025)*، $K_y(t)$ در طول فصل ثابت فرض نمی‌شود و وزن پنجره بحرانی **اوایل جولای ($K_y > 1.82$)** تا سپتامبر حفظ می‌گردد.
3. **قید شکل تک‌مدال منحنی رشد (*Senti 2026*):** $\mathcal{L}_{\text{unimodal}}(\hat{B})$ از نوسان غیرزراعی منحنی پوشش تاج در بین تاریخ‌های ابری جلوگیری می‌کند.

### ۴.۴. آزمون تشخیص تنش جهتی با وتوی ابر سرد (`CST + CUSUM`)
برای پایش عملیاتی تنش بدون برچسب در تک‌تاریخ و کشف توقف تدریجی رشد (یافته `E3` ریپوی `PINN`):
$$Z^{\text{dir}}_{p,k} = \frac{\max\!\left(0,\, \mathbf{u}_{\text{stress}}^\top \boldsymbol{\Lambda}_{p,k}^{-1}\boldsymbol{\nu}_{p,k}\right)}{\sqrt{\mathbf{u}_{\text{stress}}^\top \boldsymbol{\Lambda}_{p,k}^{-1}\mathbf{u}_{\text{stress}}}}, \qquad C_{p,k} = \max\!\left(0,\, e^{-\Delta t_k/\tau_C} C_{p,k-1} + \big(Z^{\text{dir}}_{p,k} - k_{\text{ref}}\big) V^{\text{cloud}}_{p,k}\right)$$
* $\boldsymbol{\nu}_{p,k}$ بردار نوآوری (مشاهده منهای پیش‌بینی علّی) روی کانال‌های `[SAVI, EVI2, NDMI, NDRE, ΔT]` است.
* $\mathbf{u}_{\text{stress}} = [-w_1, -w_2, -w_3, -w_4, +w_5]$ امضای چندحسگره تنش واقعی (افت سبزینگی/رطوبت + افزایش دمای تاج) را از نویز تصادفی جدا می‌کند.
* $V^{\text{cloud}}_{p,k} \in \{0, 1\}$ **وتوی ابر سرد**: اگر دمای سطح در LWIR11 به شکل غیرعادی سرد و بازتابندگی آبی جهش داشته باشد، هشدار صفر می‌شود تا ابر ریز با تنش اشتباه نشود.

---

## ۵. تله‌های فنی اثبات‌شده در پیاده‌سازی و نسخه درمان قطعی

بر اساس مستندات تجربی ریپوی `PINN` (`Research/README.md` و `Research/14`) و ادبیات آسیب‌شناسی PINN (*Krishnapriyan 2021*, *Wang 2022/2023*)، در کدنویسی PyTorch باید مراقب ۴ تله مرگبار زیر باشید:

| شناسه تله | شرح مشکل در پیاده‌سازی خام | علت ریاضی | راه‌حل الزامی در کد |
| :--- | :--- | :--- | :--- |
| **E4** | **ناپدیدشدن زیان فیزیکی:** سهم $\mathcal{L}_{\text{phys}}$ به $\le 0.2\%$ کل زیان سقوط می‌کند و $\Delta\text{AUPRC}=0.0000$ می‌شود. | نرخ رشد روزانه $\Delta B \approx 0.01$ کوچک است؛ مربع آن ($\sim 10^{-4}$) در برابر زیان مشاهده ناچیز شده و گرادیانش توسط بهینه‌ساز خفه می‌شود (*Wang 2022 NTK*). | **۱)** بی‌بعدسازی با مقیاس گام رشد ($\Delta B/\Delta B_{\text{scale}}$)، **۲)** توازن پویای وزن‌ها با **NTK / GradNorm** تا نسبت سهم فیزیک بین ۱۵ تا ۵۰٪ بماند، **۳)** ترجیح قید سخت ساختاری (*DMC-MTL*) به قید نرم. |
| **D1** | **تله هم‌ارزی (Equifinality):** پارامتر آزاد رشد $\kappa_p$ اثر شوری مزمن خاک یا ضعف راتون را می‌بلعد و مزرعه شور سالم گزارش می‌شود. | در یک مزرعه منفرد، $\kappa_p \cdot (1 - s_{\text{chronic}})$ بیش‌ازحد آزاد است؛ کاهش $\kappa_p$ و صفرکردن $s_{\text{chronic}}$ دقیقاً همان منحنی تاج را می‌سازد! | **۱)** اشتراک‌گذاری جمعیتی **$\kappa_{\text{shared}}$** در کل مزارع، **۲)** محدودکردن تفاوت چرخه با **$\alpha_{f,c} \in [0.65, 1.35]$** صرفاً از روی سن راتون، **۳)** جداسازی زمانی $K_s$ سریع از $m_t$ کند. |
| **بایاس طیفی و ReLU** | شبکه بایاس فرکانس پایین دارد (شوک آبیاری را صاف می‌کند) یا در PDE مرتبه دوم خراب می‌شود. | `ReLU` مشتق دوم صفر دارد ($d^2\sigma/dz^2 = 0$) و MLP معمولی مقادیر ویژه NTK را در فرکانس بالا سرکوب می‌کند. | استفاده از **`tanh` / `SiLU` / `sin`** در بخش‌های نیازمند مشتق مرتبه بالا + نگاشت **Fourier Features** کنترل‌شده ($\sigma \in [2, 6]$) برای جبهه‌های تند. |
| **قید نرم دوطرفه** | اگر $\lambda_{\text{phys}}$ خیلی بزرگ شود، ناهنجاری‌های واقعی تنش (هشدارها) بیش‌ازحد صاف می‌شوند. | غلبه $\mathcal{L}_{\text{PDE}}$ بر نوآوری واقعی مشاهدات ماهواره. | حفظ سهم فیزیک در باند سالم + جداسازی **مدل پیش‌زمینه علّی** از **آزمونگر نوآوری `CST+CUSUM`**. |

---

## ۶. معماری نرم‌افزاری پیشنهادی برای اجرا روی CPU / تک-GPU (PyTorch)

```text
Inputs (Irregular Satellite + Daily Weather + Static Field Meta)
 ├── Sentinel-2 S30 (5d): Red-Edge, SWIR, SAVI, EVI2, NDMI, NDRE, SWSI
 ├── Landsat 8/9 L30 (16d): LST (LWIR11) -> CWSI_sat + Cloud-Veto V_cloud
 ├── ERA5-Land Daily: T_min, T_max, ET0, PAR, VPD, P
 └── Field GIS: Polygon ID, Ratoon Stage (Plant..R7), Cultivar, Planting Date
        │
        ▼
[1] Structural Identifiability Layer (Anti-D1)
    ├── Shared Population Growth Rate: κ_shared
    ├── Causal Ratoon Capacity Map:    α_{f,c} ∈ [0.65, 1.35]
    └── Fast/Slow Stress Split:        K_s(D_t) [monotonic 1D NN] × m_t [slow spatial/soil]
        │
        ▼
[2] Continuous-Time PISSM Integrator + OU Gap Process (PyTorch Differentiable)
    ├── Daily Weather Step: Keating f_T(9, 32, 45°C) · f_W(VPD) · sen_guard(AGDD)
    ├── Hard Bounds: 0 ≤ ETa ≤ ETx , B ∈ [0,1] , Unimodal Guard
    └── At irregular satellite date t_k: OU update (no synthetic cloud-gap interpolation)
        │
        ▼
[3] Multi-Output Observation Head (Hajeb 2023 Frugal BRANN + PROSAIL-like Prior)
    ├── Maps latent canopy state B_{p,t} -> {SAVI, EVI2, NDMI} (+ optional {LAI, LSM, LCC, LNC})
    └── Maps stress/thermal channel -> {CWSI_sat / ΔT} (with cold-cloud veto)
        │
        ▼
[4] Losses (Normalized Scale, Anti-E4) & Downstream Stress Detector
    ├── L_total = L_obs(nondim) + λ_NTK · L_phys(nondim) + λ_uni · L_unimodal + λ_smooth(m_t)
    └── Directional Innovation Z^dir -> Sequential CUSUM C_{p,k} -> Fast Water vs Slow Salinity Map
```

---

## ۷. پروتکل ارزیابی صادقانه، ضد-دایره‌ای و قابل دفاع در جلسه پایان‌نامه

برای اینکه مدل در جلسه دفاع پایان‌نامه بدون ابهام و با سقف ادعای مستند (**Claim Ceiling L2**) قابل دفاع باشد، ۴ آزمایش زیر الزامی است:

1. **پروتکل ضد-دایره‌ای (Anti-Circularity Split):**
   - هیچ‌گاه متغیری که در ورودی یا تابع زیان مدل مصرف شده (مثل `LST/CWSI` یا `SAVI/LAI` هم‌زمان در ورودی و هدف) به‌عنوان حقیقت مرجع مستقل گزارش نمی‌شود.
   - اعتبارسنجی مستقل باید بر روی متغیرهای پنهان/خارجی انجام گیرد: ارزیابی **$m_t$** در برابر **$EC_e$ خاک میدانی** (*Hamzeh 2016*)، ارزیابی **$K_s$** در برابر **رطوبت عمقی `VWC (0–90 cm)`** و تقویم آبیاری جویچه‌ای (*Veysi & Hamzeh 2017*, *Zoratipour 2026*)، ارزیابی سر چندخروجی در برابر **`LAI/LSM/LCC/LNC`** (*Hajeb 2023*) و ارزیابی انتگرال تنش در برابر **عملکرد مزرعه‌ای** (*Motlagh 2026*).
2. **آزمون تعمیم بین‌سالی و اقلیم دیده‌نشده (`LOYO` — Leave-One-Year-Out):**
   - آموزش روی سال‌های عادی و آزمون روی یک سال خشک/گرمای شدید دیده‌نشده برای مقایسه مستقیم مدل پیشنهادی با `Pure LSTM/Transformer`، `Soft PINN خام` و خط مبنای `FAO-56`.
3. **آزمایش ابطال اجزای فیزیک (Ablation Suite):**
   - مقایسه کنترل‌شده روی ۵ نسخه: (۱) `Pure NN` ($\lambda=0$)، (۲) `Soft PINN بی‌مقیاس (E4)`، (۳) `κ آزاد (تله D1)`، (۴) `مدل کامل بدون تفکیک آب/شوری` و (۵) `مدل کامل پیشنهادی (κ مشترک + α علّی + تفکیک Ks×m_t + NTK)`.
4. **پنجره تمرکز زراعی و تزریق مصنوعی کنترل‌شده:**
   - گزارش جداگانه معیارها در پنجره بحرانی **جولای–سپتامبر** (هم‌زمان با اوج $K_y > 1.82$ در امیرکبیر) و آزمون بازیابی شوک‌های تزریق‌شده (تنش حاد آبی در برابر تنش تدریجی شوری، یافته‌های `E2/E3`).

---

## ۸. فهرست استنادات کلیدی برای متن پایان‌نامه

1. **Hamzeh, S., Naseri, A. A., AlaviPanah, S. K., Bartholomeus, H., & Herold, M. (2013, 2016).** *Assessing the accuracy of hyperspectral and multispectral satellite imagery for categorical and quantitative mapping of salinity stress in sugarcane fields.* JAG, 21 (282–290) & 52 (412–421). `DOI: 10.1016/j.jag.2016.06.024`
2. **Veysi, S., Naseri, A. A., Hamzeh, S., & Bartholomeus, H. (2017).** *A satellite based crop water stress index for irrigation scheduling in sugarcane fields.* Agric. Water Manage., 189, 70–86. `DOI: 10.1016/j.agwat.2017.04.016`
3. **Hajeb, M., Hamzeh, S., Alavipanah, S. K., Neissi, L., & Verrelst, J. (2023).** *Simultaneous retrieval of sugarcane variables from Sentinel-2 data using Bayesian regularized neural network.* JAG, 116, 103168. `DOI: 10.1016/j.jag.2022.103168`
4. **Veysi, S. et al. (2023).** *A new approach to estimate daily evapotranspiration, based on Landsat data and FAO56 principles.* Int. J. Remote Sensing, 44, 4727–4752. `DOI: 10.1080/01431161.2023.2237662`
5. **Zoratipour, E., Veysi, S. et al. (2025, 2026).** *Deriving hourly/daily CWSI via proximal sensing & Landsat–Sentinel-2 comparison in Amirkabir sugarcane.* Ain Shams Eng. J. / Agric. Water Manage. `DOI: 10.1016/j.asej.2025.103903`
6. **Motlagh, A. H., Veysi, S., Mohammadi, A. S., & Naseri, A. A. (2026a, 2026b).** *ML diagnosis of sugarcane yield variability (Water × Salinity) & satellite-derived local Ky in Amirkabir.* Smart Agric. Technol., 14 & Agric. Water Manage., 330. `DOI: 10.1016/j.atech.2026.102391`
7. **Raissi, M., Perdikaris, P., & Karniadakis, G. E. (2019).** *Physics-informed neural networks.* J. Comput. Phys., 378, 686–707. `DOI: 10.1016/j.jcp.2018.10.045`
8. **Karniadakis, G. E. et al. (2021).** *Physics-informed machine learning.* Nature Reviews Physics, 3, 422–440. `DOI: 10.1038/s42254-021-00314-5`
9. **Krishnapriyan, A. S. et al. (2021).** *Characterizing possible failure modes in physics-informed neural networks.* NeurIPS. `arXiv:2109.01050`
10. **Wang, S., Yu, X., & Perdikaris, P. (2022) & Wang, S. et al. (2023).** *NTK perspective on PINN training* (`JCP 449`) & *An Expert’s Guide to Training PINNs* (`arXiv:2308.08468`).
11. **Shi, Y. et al. (2026).** *AgriPINN: A Process-Informed Neural Network for Interpretable and Scalable Crop Biomass Prediction Under Water Stress.* `arXiv:2601.16045`
12. **Solow, W. et al. (2026).** *DMC-MTL: Dynamic Parameter Calibration and Multi-Task Learning.* IJCAI-26. `arXiv:2603.15411`
13. **Fang, J., & Gentine, P. (2024).** *DifferLand: Exploring Optimal Complexity for Water Stress Representation.* JAMES, 16(12). `DOI: 10.1029/2024MS004308`
14. **Xu, J. et al. (2025).** *SAFY-Sugar: Sugarcane biomass from Sentinel-2 LAI.* JAG, 140, 104570. `DOI: 10.1016/j.jag.2025.104570`
15. **Zérah, Y., Valero, S., & Inglada, J. (2024).** *PROSAIL-VAE: Physics-constrained deep learning for Sentinel-2 retrieval.* RSE, 312, 114309. `DOI: 10.1016/j.rse.2024.114309`
16. **Miranda, M. et al. (2025).** *Informed Learning for Estimating Drought Stress via Evapotranspiration Proxy.* `arXiv:2510.18648`
17. **Paciolla, N., Corbari, C. et al. (2025).** *Salinity stress and water availability inferred from satellite LAI.* Precision Agriculture, 26, 91. `DOI: 10.1007/s11119-025-10279-5`
18. **Lin, Y. et al. (2026).** *NeuralCrop: Combining physics and machine learning for crop modelling.* `arXiv:2512.20177` & **Senti et al. (2026)** (`arXiv:2608.14281`).
