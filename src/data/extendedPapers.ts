import { PaperRecord } from './types';

export const EXTENDED_PAPERS: PaperRecord[] = [
  // ================= PHYSICS, CROP MODELS & OBSERVATION OPERATORS =================
  {
    id: 'monteith-1972',
    shortName: 'Monteith (1972, 1977) · قانون بهره‌وری نوری',
    title: 'Solar radiation and productivity in tropical ecosystems & Climate and efficiency of crop production in Britain',
    authors: 'J. L. Monteith',
    year: 1977,
    venue: 'Journal of Applied Ecology (1972) & Phil. Trans. R. Soc. Lond. B (1977)',
    identifier: 'DOI: 10.1098/rstb.1977.0140',
    category: 'physics_obs',
    originTag: 'مرجع کلاسیک فیزیک و مشاهده',
    paradigm: 'کارایی مصرف تابش (RUE/LUE) و جذب نوری بیر–لامبرت',
    cropOrDomain: 'اکوسیستم‌های زراعی (پایه SAFY، LINTUL و مدل‌های نیشکر)',
    labelNeed: 'ضریب خاموشی تاج k و کارایی تابش ε_RUE (کالیبره با هواشناسی)',
    keyEquationLatex: String.raw`\mathrm{NPP} = \varepsilon_{\text{RUE}} \int \mathrm{PAR}(t)\,(1 - e^{-k\,\mathrm{LAI}(t)})\,f_{\text{stress}}\,dt`,
    summaryFa:
      'نشان داد تولید ماده خشک گیاه در شرایط بدون تنش تناسب مستقیم و پایداری با مجموع تابش فعال فتوسنتزی جذب‌شده (APAR) دارد. این رابطه ساده پایه اصلی تمامی مدل‌های فرآیندی سبک (SAFY، LINTUL، GDD-LUE) است.',
    keyNumbersFa:
      'در گیاهان C4 مانند نیشکر، مقادیر ε_RUE بین 1.7 تا 2.1 g DM/MJ PAR و ضریب خاموشی k حدود 0.55 تا 0.62 گزارش شده است.',
    limitationFa:
      'در تنش شدید آب، شوری یا پیری انتهایی فصل، ε_RUE ثابت نمی‌ماند و به تعدیلگرهای تنش و دما نیاز دارد.',
    khuzestanRelevanceFa:
      'موتور اصلی رشد زیست‌توده در فصل ۸ و هسته مدل‌های سبک پیشنهادی برای نیشکر خوزستان بدون نیاز به پارامترهای سنگین WOFOST.',
  },
  {
    id: 'allen-fao56-1998',
    shortName: 'Allen et al. (FAO-56, 1998) · پنمن–مونتیث و بیلان آب',
    title: 'Crop evapotranspiration: Guidelines for computing crop water requirements (FAO Irrigation and Drainage Paper 56)',
    authors: 'R. G. Allen, L. S. Pereira, D. Raes, M. Smith',
    year: 1998,
    venue: 'FAO Irrigation and Drainage Paper No. 56, Rome',
    identifier: 'ISBN: 92-5-104219-5',
    category: 'physics_obs',
    originTag: 'مرجع کلاسیک فیزیک و مشاهده',
    paradigm: 'پنمن–مونتیث ET₀ + ضریب گیاهی Kc + بیلان سطلی ناحیه ریشه (Ks)',
    cropOrDomain: 'مدیریت آب و تنش آبی تمامی محصولات زراعی (استاندارد جهانی)',
    labelNeed: 'داده هواشناسی روزانه (دما، رطوبت، باد، تابش) + عمق ریشه و TAW',
    keyEquationLatex: String.raw`D_{r,t} = D_{r,t-1} - P_t - I_t + ET_{c,\text{adj},t} + DP_t, \qquad K_s = \frac{\mathrm{TAW} - D_r}{(1-p)\,\mathrm{TAW}}`,
    summaryFa:
      'استاندارد بین‌المللی محاسبه تبخیر–تعرق مرجع (Penman–Monteith) و مدل سطلی یک‌بعدی تخلیه آب ناحیه ریشه، که تنش آبی Ks را به شکل تابع خطی قطعه‌ای از کمبود رطوبت تعریف می‌کند.',
    keyNumbersFa:
      'برای نیشکر آستانه تخلیه مجاز استاندارد p ≈ 0.65 و TAW بسته به بافت خاک خوزستان معمولاً 110–155 mm در متر اول است (که Veysi 2023 نشان داد Kc آن در امیرکبیر 12–18٪ نیاز به اصلاح محلی دارد).',
    limitationFa:
      'مدل سطلی توزیع عمقی ریچاردز، صعود مویینگی آب زیرزمینی کم‌عمق خوزستان و بایاس اقلیم فراخشک روی جدول Kc را به‌تنهایی نمی‌بیند.',
    khuzestanRelevanceFa:
      'اسکلت بیلان آب در فصل ۸ و منبع تولید پیشین فیزیکی تنش سریع آبی (Ks) برای تفکیک از شوری کند در نیشکر امیرکبیر.',
  },
  {
    id: 'wofost-apsim-lintul',
    shortName: 'WOFOST / LINTUL / APSIM-Sugarcane (Keating 1999)',
    title: 'Process-based Crop Growth Simulators: WOFOST, LINTUL-5 & APSIM-Sugar',
    authors: 'C. A. van Diepen, J. Wolf, H. van Keulen · B. A. Keating et al. (APSIM-Sugarcane)',
    year: 1999,
    venue: 'Agricultural Systems / Field Crops Research (1999, Vol. 61, 253–271)',
    identifier: 'DOI: 10.1016/S0378-4290(98)00167-3',
    category: 'physics_obs',
    originTag: 'مرجع کلاسیک فیزیک و مشاهده',
    paradigm: 'مدل‌های فرآیندی چندفازی رشد (WOFOST / LINTUL) و مدل تخصصی نیشکر (APSIM-Sugar)',
    cropOrDomain: 'شبیه‌سازی رشد روزانه، پارتیشن‌بندی قند/ساقه، آب، نیتروژن و چرخه راتون',
    labelNeed: 'کالیبراسیون ده‌ها پارامتر رقم، خاک چندلایه و مدیریت آبیاری/کود',
    keyEquationLatex: String.raw`\frac{dW}{dt} = f_{\text{part}}(\mathrm{AGDD})\,\big[P_{\text{gross}} - R_m\big],\qquad f_T^{\text{Keating}}(T) \in [0, 1]`,
    summaryFa:
      'مقایسه خانواده مدل‌های مکانیکی کلاسیک: LINTUL بر پایه RUE و سبک؛ WOFOST دارای فتوسنتز لایه‌ای گاوسی و تنفس صریح؛ و APSIM-Sugarcane دارای تابع کاردینال ۹/۳۲/۴۵ درجه، تخصیص ساکارز به ساقه و افت بنیه راتون.',
    keyNumbersFa:
      'تعداد پارامترها از ~۱۵ در SAFY تا ~۳۵ در LINTUL، ~۷۰ در WOFOST و بیش از ۱۱۰ در APSIM-Sugarcane متغیر است.',
    limitationFa:
      'تغییرناپذیری خودکار نسبت به ناهمگنی پیکسلی، سختی گرادیان‌گیری در نسخه‌های Fortran/C# (پیش از diffWOFOST/torchcrop) و هم‌ارزی پارامترها.',
    khuzestanRelevanceFa:
      'تابع حرارتی Keating در APSIM مستقیماً وارد فصل ۵ و ۷ شده و جدول تطبیقی فصل ۹ معیار انتخاب مدل سبک به‌جای APSIM کامل در سطح پیکسلی را روشن می‌کند.',
  },
  {
    id: 'prosail-scope-2009',
    shortName: 'Jacquemoud et al. (PROSAIL, 2009) & van der Tol et al. (SCOPE, 2009)',
    title: 'PROSPECT + SAIL & Energy Balance and Fluorescence Radiative Transfer (SCOPE)',
    authors: 'S. Jacquemoud et al. (2009) · C. van der Tol et al. (2009)',
    year: 2009,
    venue: 'Remote Sensing of Environment (PROSAIL: 113, S56–S66) & Biogeosciences (SCOPE: 6, 2709–2729)',
    identifier: 'DOI: 10.1016/j.rse.2008.01.026',
    category: 'physics_obs',
    originTag: 'مرجع کلاسیک فیزیک و مشاهده',
    paradigm: 'انتقال تابش نوری 1D/4-stream (PROSAIL) و جفت‌شدگی حرارتی-فلورسانس-فتوسنتز (SCOPE)',
    cropOrDomain: 'عملگر مشاهده طیف اپتیکی 400–2500nm، دمای تاج (TIR) و SIF',
    labelNeed: 'مشخصات هندسی خورشید/سنجنده + تابع پاسخ طیفی (SRF)',
    keyEquationLatex: String.raw`\rho_{\text{TOC}}(\lambda) = \mathrm{SAIL}(\rho_{\text{leaf}}(\mathbf{x}),\,\tau_{\text{leaf}}(\mathbf{x}),\, \mathrm{LAI},\, \Omega_{\text{BRDF}}),\qquad R_n = H + \lambda E + G`,
    summaryFa:
      'PROSAIL طیف بازتاب تاج را از ۷–۹ پارامتر برگ و ساختار تاج می‌سازد؛ SCOPE گام فراتر رفته و بیلان انرژی برگ‌-به-برگ و تابش حرارتی + فلورسانس کلروفیل را هم‌زمان حل می‌کند.',
    keyNumbersFa:
      'هزینه یک اجرای SCOPE حدود ۱۰۰ تا ۵۰۰ برابر سنگین‌تر از PROSAIL تحلیلی است؛ به همین دلیل در پیاده‌سازی‌های عصبی از امولاتور یا PROSAIL-torch استفاده می‌شود.',
    limitationFa:
      'وارون‌سازی تک‌تصویری آن به شدت بدحال (Ill-posed / Equifinality) است؛ بدون قید زمانی یا چندحسگره پاسخ یکتا نمی‌دهد.',
    khuzestanRelevanceFa:
      'هسته فصل‌های ۹ و ۱۰ برای طراحی عملگر مشاهده HLS (تصحیح اثر زاویه دید در مزارع ردیفی نیشکر و تبدیل حالت LAI به باندهای واقعی).',
  },
  {
    id: 'attema-ulaby-wcm-sebal',
    shortName: 'Attema & Ulaby (WCM, 1978) & Bastiaanssen (SEBAL, 1998)',
    title: 'Vegetation modeled as a water cloud (SAR) & A remote sensing surface energy balance algorithm for land (SEBAL)',
    authors: 'E. P. W. Attema & F. T. Ulaby (1978) · W. G. M. Bastiaanssen et al. (1998)',
    year: 1978,
    venue: 'Radio Science (13: 357–364) & Journal of Hydrology (212–213: 198–212)',
    identifier: 'DOI: 10.1029/RS013i002p00357',
    category: 'physics_obs',
    originTag: 'مرجع کلاسیک فیزیک و مشاهده',
    paradigm: 'مشاهده چندحسگری: پراکنش مایکروویو SAR (WCM) + بیلان انرژی حرارتی LST',
    cropOrDomain: 'پایش پیوسته تاج و رطوبت در هوای ابری/ریزگرد و تبخیر–تعرق سطحی',
    labelNeed: 'کالیبراسیون ۲ تا ۴ ضریب تجربی A, B برای WCM؛ پیکسل‌های گرم/سرد در SEBAL',
    keyEquationLatex: String.raw`\sigma^0 = \tau^2 \sigma^0_{\text{soil}} + A\cdot \mathrm{VWC}\cos\theta\,(1-\tau^2),\qquad \lambda ET = R_n - G - H(\Delta T_a)`,
    summaryFa:
      'مدل آب‌ابر Attema–Ulaby پوشش گیاهی را به‌صورت یک لایه همگن از قطرات آب (تضعیف و پراکنش حجمی) مدل می‌کند و اجازه می‌دهد Sentinel-1 با عبور از ابر تغییر ساختار و برداشت نیشکر را رصد کند؛ SEBAL دمای سطح لندست را به شار تبخیر-تعرق تبدیل می‌کند.',
    keyNumbersFa:
      'با افزودن ۲ پارامتر A و B روی Sentinel-1 VV/VH، افت برداشت ناگهانی نیشکر با تفاضل بیش از 3–5 dB بدون نیاز به تصویر اپتیکی قابل تشخیص است.',
    limitationFa:
      'در LAI بسیار بالا (LAI > 4 در نیشکر بالغ) سیگنال C-band اشباع می‌شود و زبری شخم ردیفی روی بازتاب خاک اثر می‌گذارد.',
    khuzestanRelevanceFa:
      'ستون فقرات فصل ۱۱ و آزمایشگاه ۷: جایگزینی یا تکمیل روزهای پرگردوغبار/ابری تابستان و زمستان خوزستان با Sentinel-1 و پیوند مستقیم به پژوهش‌های Veysi 2023.',
  },

  // ================= SOLVERS, CONTINUOUS-TIME, DATA ASSIMILATION, EVENTS & SSL =================
  {
    id: 'chen-neural-ode-2018',
    shortName: 'Chen et al. (Neural ODE, NeurIPS 2018) & Rubanova (Latent ODE, 2019)',
    title: 'Neural Ordinary Differential Equations & Latent ODEs for Irregularly-Sampled Time Series',
    authors: 'R. T. Q. Chen, Y. Rubanova, J. Bettencourt, D. Duvenaud',
    year: 2018,
    venue: 'NeurIPS 2018 (Best Paper) & NeurIPS 2019 (Latent ODE)',
    identifier: 'arXiv:1806.07366 / arXiv:1907.03907',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'مدل زمان‌پیوسته با روش حساسیت الحاقی O(1) Memory و انکودر ODE-RNN',
    cropOrDomain: 'سری‌های زمانی با گام نامنظم (پزشکی و گذرهای ناهم‌زمان ماهواره)',
    labelNeed: 'سری زمانی مشاهدات با مهر زمانی واقعی t_k (بدون نیاز به شبکه زمانی ثابت)',
    keyEquationLatex: String.raw`\frac{d\mathbf{z}(t)}{dt} = f_\theta(\mathbf{z}(t), t),\qquad \mathbf{z}_1 = \mathrm{ODESolve}(\mathbf{z}_0, f_\theta, t_0, t_1)`,
    summaryFa:
      'نشان داد لایه‌های شبکه عمیق را می‌توان به حد پیوسته برد و به‌جای پس‌انتشار حافظه‌بر BPTT، با حل یک معادله الحاقی در جهت معکوس زمان گرادیان را با حافظه O(1) محاسبه کرد؛ نسخه Latent ODE این ساختار را برای مشاهدات نامنظم تعمیم داد.',
    keyNumbersFa:
      'کاهش مصرف حافظه از O(N_steps · H) به O(H)؛ امکان نمونه‌برداری یا استنتاج حالت در هر لحظه دلخواه بین گذرهای ۵ روزه و ۱۶ روزه.',
    limitationFa:
      'برای معادلات سخت (Stiff) یا با نوسان سریع، حل‌گرهای صریح تعداد گام زیادی می‌خورند و پس‌انتشار از حل‌گرهای ضمنی یا Checkpoint‌شده گاهی پایدارتر و سریع‌تر است.',
    khuzestanRelevanceFa:
      'بنای نظری فصل ۱۲ و ۱۳ و شبیه‌ساز آزمایشگاه ۶ برای مقایسه حافظه و پایداری حل‌گر روی سری‌های نامنظم HLS.',
  },
  {
    id: 'evensen-enkf-2003',
    shortName: 'Evensen (EnKF, 2003) & Weak-Constraint 4D-Var (Fisher 2005)',
    title: 'The Ensemble Kalman Filter: theoretical formulation and practical implementation & Weak-Constraint 4D-Var',
    authors: 'G. Evensen (2003) · M. Fisher, M. Leutbecher, G. A. Kelly (2005)',
    year: 2003,
    venue: 'Ocean Dynamics (53: 343–367) & Q. J. R. Meteorol. Soc.',
    identifier: 'DOI: 10.1007/s10236-003-0036-9',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'جذب داده اسمبل غیرخطی (EnKF) و بهینه‌سازی مسیر با اجازه خطای مدل (WC-4DVar)',
    cropOrDomain: 'تلفیق مدل‌های دینامیک با مشاهدات ماهواره‌ای پراکنده',
    labelNeed: 'تخمین واریانس خطای مدل Q و واریانس مشاهده R',
    keyEquationLatex: String.raw`\mathbf{x}_k^a = \mathbf{x}_k^f + \mathbf{K}_k(\mathbf{y}_k - \mathcal{H}(\mathbf{x}_k^f)),\qquad \min_{\mathbf{z}_{0:T}} J_{\text{WC-4DVar}}`,
    summaryFa:
      'EnKF کوواریانس خطای پیش‌بینی را از پراکندگی یک اسمبل ذره بدون نیاز به ماتریس ژاکوبین تانژانت-خطی تخمین می‌زند؛ Weak-Constraint 4D-Var در مقایسه با نوع سخت، جمله خطای مدل را برای جبران آبیاری یا تنش پیش‌بینی‌نشده آزاد می‌گذارد.',
    keyNumbersFa:
      'با فقط ۲۰ تا ۵۰ عضو اسمبل در مدل‌های یک‌بعدی زراعی (مثل PISSM یا SAFY) پایدار می‌شود و مستقیماً عدم‌قطعیت پسین را تولید می‌کند.',
    limitationFa:
      'در فرم گوسی خالص به دورافتاده‌های ابر یا شوک برداشت حساس است مگر با درست‌نمای دم‌سنگین یا استنتاج حاشیه‌ای جایگزین شود.',
    khuzestanRelevanceFa:
      'مبنای الگوریتمی فصل ۱۴ و آزمایشگاه ۷: مقایسه EnKF گوسی معمولی در برابر جذب داده مقاوم به ابر در نیشکر.',
  },
  {
    id: 'adams-mackay-bocpd-2007',
    shortName: 'Adams & MacKay (BOCPD, 2007) & Neural Jump SDE (Jia 2019)',
    title: 'Bayesian Online Changepoint Detection & Neural Jump Stochastic Differential Equations',
    authors: 'R. P. Adams & D. J. C. MacKay (2007) · J. Jia & A. R. Benson (NeurIPS 2019)',
    year: 2007,
    venue: 'arXiv:0710.3742 (BOCPD) & NeurIPS 2019 (Neural Jump SDE)',
    identifier: 'arXiv:0710.3742',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'توزیع پسین طول دوره جاری (Run-Length) و معادلات دیفرانسیل تصادفی پرشی',
    cropOrDomain: 'کشف آنلاین برداشت، آبیاری ناگهانی و سیلاب بدون تقویم زراعی ثابت',
    labelNeed: 'تابع خطر تغییر رژیم H(r) و مدل پیش‌بینی پیشین تک‌گام',
    keyEquationLatex: String.raw`P(r_t \mid \mathbf{y}_{1:t}) = \frac{P(r_t, \mathbf{y}_{1:t})}{\sum_{r'} P(r', \mathbf{y}_{1:t})}`,
    summaryFa:
      'BOCPD در هر گذر جدید احتمال اینکه رژیم رشد ادامه دارد یا به نقطه شکست جدیدی (r_t=0) پریده را به‌صورت بازگشتی و دقیق محاسبه می‌کند؛ Neural Jump SDE این منطق را با فرآیندهای نقطه‌ای زمانی تلفیق می‌کند.',
    keyNumbersFa:
      'مکمل طبیعی CUSUM یک‌سویه برای تفکیک افت شدید برداشت (پرش آنی) از تنش تدریجی شوری/خشکی.',
    limitationFa:
      'اگر یک ابر سرد بدون فیلتر وتو وارد شود، BOCPD ممکن است تغییر کاذب اعلام کند؛ نیاز به ترکیب با مدل ابر فصل ۱۶ دارد.',
    khuzestanRelevanceFa:
      'ستون فقرات فصل ۱۵ برای تشخیص تاریخ واقعی درو و تغییر دوره راتون در مزارع امیرکبیر بدون اتکا به تقویم فرضی.',
  },
  {
    id: 'tseng-presto-2023',
    shortName: 'Tseng et al. (Presto, 2023) & Allen et al. (Galileo, 2024)',
    title: 'Lightweight, Pre-trained Transformers for Remote Sensing Time Series (Presto) & Galileo',
    authors: 'G. Tseng, R. Cartuyvels, I. Zvonkov, M. Purohit, D. Rolnick, H. Kerner',
    year: 2023,
    venue: 'arXiv:2304.14065 (Presto) & arXiv:2502.07067 (Galileo)',
    identifier: 'arXiv:2304.14065',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'مدل پایه سری زمانی چندحسگره خودنظارتی (Masked Autoencoding S1+S2+ERA5)',
    cropOrDomain: 'طبقه‌بندی محصول، برآورد عملکرد و بازسازی سری‌های پراکنده با حافظه بسیار کم',
    labelNeed: 'پیش‌آموزش کاملاً بدون برچسب روی میلیون‌ها پیکسل چندحسگره جهانی',
    keyEquationLatex: String.raw`\text{GroupTokens}(\mathrm{S1, S2}_{\text{NIR/SWIR/RE}}, \mathrm{ERA5}, \mathrm{DEM}) \xrightarrow{\text{Random Channel+Time Mask}} \text{Reconstruct}`,
    summaryFa:
      'Presto یک ترنسفورمر سبک (~400K پارامتر) است که باندهای مختلف حسگرها را گروه‌بندی کرده و با ماسک‌کردن تصادفی زمان و کانال‌ها روی جفت‌های S1، S2 و ERA5 پیش‌آموزش می‌بیند؛ Galileo یادگیری چندمقیاسه محلی-سراسری را به آن اضافه کرد.',
    keyNumbersFa:
      'با حجم بسیار کوچک (<2MB وزن)، در بسیاری از بنچمارک‌های کشاورزی کم‌برچسب مدل‌های حجیم تصویرمحور SatMAE را شکست داد.',
    limitationFa:
      'پیش‌آموزش آن‌ها بر مبنای داده ماهانه یا ترکیبی است و فاقد معادلات صریح بیلان آب یا قید شوری/راتون است.',
    khuzestanRelevanceFa:
      'مرجع اصلی فصل ۱۷: ایده‌آل به‌عنوان انکودر قوی ویژگی‌های چندحسگره (S1+HLS+ERA5) که خروجی آن پارامترها یا شرایط اولیه یک مدل فیزیکی سبک را تغذیه کند.',
  },
  {
    id: 'irregular-encoders-grud-mtan-ltae',
    shortName: 'Che (GRU-D, 2018) · Shukla (mTAN, 2021) · Garnot (L-TAE, 2020) · Mamba/S4',
    title: 'Irregular Time-Series Encoders: GRU-D, Multi-Time Attention, L-TAE & State-Space Models',
    authors: 'Z. Che et al. (2018) · S. Shukla & B. Marlin (ICLR 2021) · V. S. F. Garnot (2020) · A. Gu & T. Dao (Mamba 2023)',
    year: 2021,
    venue: 'Scientific Reports / ICLR / CVPRW / arXiv',
    identifier: 'arXiv:2101.10318 (mTAN)',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'تضعیف نمایی زمان-آگاه (GRU-D)، توجه زمان‌پیوسته (mTAN/L-TAE) و فضای حالت O(L)',
    cropOrDomain: 'کدگذاری گذرهای ماهواره‌ای نامنظم به‌صورت توکن‌های برچسب‌خورده با تاریخ و حسگر',
    labelNeed: 'سری مشاهدات با بردار فاصله زمانی Δt یا کدگذاری پیوسته DOY',
    keyEquationLatex: String.raw`\tilde{h}_{t_{k-1}} = e^{-\max(0, W_\gamma \Delta t_k)} \odot h_{t_{k-1}}, \qquad \text{Token}_k = [\mathbf{y}_k,\, \mathrm{Time2Vec}(t_k),\, \mathrm{SensorID}_k,\, \Omega_k]`,
    summaryFa:
      'مقایسه ۴ خانواده مدرن کدگذاری داده نامنظم: GRU-D برای جبران غیبت، mTAN برای نگاشت به شبکه مرجع پیوسته با توجه، L-TAE با کوئری یادگرفتنی سبک مخصوص سری ماهواره (پرچمدار SITS)، و S4/Mamba برای دنباله‌های طولانی با پیچیدگی خطی.',
    keyNumbersFa:
      'L-TAE با کمتر از ۲۰۰ هزار پارامتر و پیچیدگی کم، به‌مدت چند سال استاندارد طلایی انکودینگ سری‌های زمانی Sentinel-2 بوده است.',
    limitationFa:
      'بدون قید فیزیکی خروجی، ممکن است توکن‌های آلوده به ابر یا اختلاف کالیبراسیون L30/S30 را به‌عنوان دینامیک واقعی محصول جذب کنند.',
    khuzestanRelevanceFa:
      'راهنمای معماری فصل ۱۸ برای پردازش مستقیم گذرهای ناهم‌زمان HLS و Sentinel-1 بدون هیچ درون‌یابی (Interpolation) مخرب.',
  },
  {
    id: 'angelopoulos-conformal-2021',
    shortName: 'Angelopoulos & Bates (2021) · پیش‌بینی و طبقه‌بندی کانفورمال',
    title: 'A Gentle Introduction to Conformal Prediction and Distribution-Free Uncertainty Quantification',
    authors: 'A. N. Angelopoulos & S. Bates',
    year: 2021,
    venue: 'Foundations and Trends in Machine Learning / arXiv:2107.07511',
    identifier: 'arXiv:2107.07511',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'کالیبراسیون عدم‌قطعیت غیرپارامتری (Split & Adaptive Conformal Prediction)',
    cropOrDomain: 'فواصل اطمینان تضمینی و کنترل هشدار کاذب در پایش سریالی',
    labelNeed: 'یک مجموعه کالیبراسیون تعویض‌پذیر (یا کالیبراسیون تطبیقی آنلاین ACI برای سری زمانی)',
    keyEquationLatex: String.raw`\mathbb{P}\!\left(Y_{\text{test}} \in \hat{C}(X_{\text{test}})\right) \ge 1 - \alpha`,
    summaryFa:
      'تضمین ریاضی پوشش (1−α) را بدون هیچ فرضی درباره نرمال بودن خطاها ارائه می‌دهد و می‌تواند به‌صورت لایه پس‌پردازش روی خروجی هر مدل بیزی، اسمبل یا PINN سوار شود.',
    keyNumbersFa:
      'با ترکیب یک اسمبل ۵ عضوی و Split/Adaptive Conformal، شکاف پوشش (PICP در برابر هدف ۹۰٪) عملاً به زیر ۲٪ کاهش می‌یابد.',
    limitationFa:
      'در سری‌های زمانی دارای تغییر توزیع (Distribution Shift) باید از نسخه تطبیقی (Adaptive Conformal Inference) و کنترل نرخ هشدار کاذب ترتیبی استفاده شود.',
    khuzestanRelevanceFa:
      'مبنای فصل ۱۹ و آزمایشگاه ۷: تبدیل خروجی مدل تنش نیشکر به بازه‌های مطمئن برای تصمیم‌گیری آبیاری و کاهش هشدارهای کاذب.',
  },
  {
    id: 'kidger-sciml-ecosystem-2022',
    shortName: 'Kidger (Diffrax / torchdiffeq) · DeepXDE · PhysicsNeMo · PCSE / pyFAO56',
    title: 'On Neural Differential Equations & Differentiable Crop/RTM Scientific Computing Frameworks',
    authors: 'P. Kidger (2022) · L. Lu et al. (DeepXDE, SIAM 2021) · A. de Wit (PCSE) · K. Thorp (pyFAO56)',
    year: 2022,
    venue: 'PhD Thesis Oxford / SIAM Review / GitHub Scientific Python Ecosystems',
    identifier: 'arXiv:2202.02435',
    category: 'dynamics_ssl',
    originTag: 'مرجع مدرن ODE، جذب داده و SSL',
    paradigm: 'اکوسیستم ابزارهای تفاضل‌پذیر (PyTorch, JAX/Diffrax, DeepXDE) و کتابخانه‌های زراعی آماده',
    cropOrDomain: 'حل ODE/SDE، PDEهای پیچیده و شبیه‌سازی آماده WOFOST / FAO-56 / PROSAIL',
    labelNeed: 'زیرساخت خودتمایزگری (AD) + جفت‌سازی با داده‌های اقلیمی و ماهواره‌ای',
    keyEquationLatex: String.raw`\nabla_\theta \mathcal{L} \;\xleftarrow{\text{AD / vmap / torch.compile}}\; \mathrm{Solve}\big(f_\theta,\, \mathbf{z}_0,\, \mathbf{t}\big)`,
    summaryFa:
      'جمع‌بندی عملی ابزارهای مدرن: در اکوسیستم پایتورچ `torchdiffeq` و `torchsde`، در JAX کتابخانه سریع و پایدار `Diffrax` (مخصوصاً برای حل‌گرهای ضمنی و SDE)، برای PDEهای چندبعدی `DeepXDE` و `PhysicsNeMo`، و در کشاورزی `PCSE/diffWOFOST`، `pyFAO56` و `prosail-torch`.',
    keyNumbersFa:
      'استفاده از `torch.compile` یا JAX `jit` به همراه `vmap` روی حل‌گر ODE روزانه ۵۰۰ مزرعه می‌تواند سرعت CPU را ۵ تا ۲۵ برابر بیشتر از حلقه پایتون خالص کند.',
    limitationFa:
      'کتابخانه‌های سنگین مثل PhysicsNeMo برای مسائل 3D CFD ساخته شده‌اند و برای ODEهای تک‌مزرعه‌ای سربار مهندسی بی‌مورد دارند.',
    khuzestanRelevanceFa:
      'نقشه راه عملی فصل ۲۱ و ۲۲ برای انتخاب پشته نرم‌افزاری بهینه روی CPU/GPU در پیاده‌سازی پایان‌نامه.',
  },
];
