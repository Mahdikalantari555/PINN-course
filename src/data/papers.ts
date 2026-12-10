import { PaperRecord } from './types';
import { EXTENDED_PAPERS } from './extendedPapers';

const BASE_PAPERS: PaperRecord[] = [
  // ================= FOUNDATIONAL PINN =================
  {
    id: 'raissi-2019',
    shortName: 'Raissi et al. (2019)',
    title: 'Physics-informed neural networks: A deep learning framework for solving forward and inverse problems involving nonlinear partial differential equations',
    authors: 'M. Raissi, P. Perdikaris, G. E. Karniadakis',
    year: 2019,
    venue: 'Journal of Computational Physics, 378, 686–707',
    identifier: 'DOI: 10.1016/j.jcp.2018.10.045',
    category: 'foundational',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'Vanilla PINN (Soft PDE Residual + Autodiff)',
    cropOrDomain: 'PDEهای غیرخطی (Burgers، Schrödinger، Navier–Stokes)',
    labelNeed: 'داده مرزی/اولیه کم + نقاط کالوکیشن بی‌برچسب',
    keyEquationLatex: String.raw`\mathcal{L} = \mathrm{MSE}_u + \mathrm{MSE}_f,\quad f := u_t + \mathcal{N}[u;\lambda]`,
    summaryFa:
      'مقاله بنیان‌گذار PINN که نشان داد می‌توان معادلات دیفرانسیل جزئی را با مشتق‌گیری خودکار (Autodiff) مستقیماً در تابع زیان یک شبکه عصبی قرار داد و هم مسائل مستقیم و هم کشف پارامترهای معکوس را در حضور داده‌های اندک حل کرد.',
    keyNumbersFa:
      'حل دقیق معادله Burgers و Navier–Stokes با ۱۰۰ تا ۲۰۰ نقطه مشاهده و کشف ضریب ویسکوزیته با خطای زیر ۱٪ حتی با ۱٪ نویز.',
    limitationFa:
      'در مسائل سفت (Stiff)، چندمقیاسی، بازه‌های زمانی طولانی و ناموازنه گرادیان‌ها به شدت دچار کندی یا شکست آموزش می‌شود.',
    khuzestanRelevanceFa:
      'پایه مفهومی کل دوره: ایده ارزیابی باقیمانده فیزیکی در نقاط بدون مشاهده (Collocation) همان ایده‌ای است که برای پر کردن شکاف ابری ۱۶ روزه Landsat به کار می‌آید.',
  },
  {
    id: 'karniadakis-2021',
    shortName: 'Karniadakis et al. (2021)',
    title: 'Physics-informed machine learning',
    authors: 'G. E. Karniadakis, I. G. Kevrekidis, L. Lu, P. Perdikaris, S. Wang, L. Yang',
    year: 2021,
    venue: 'Nature Reviews Physics, 3, 422–440',
    identifier: 'DOI: 10.1038/s42254-021-00314-5',
    category: 'foundational',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'سه سوگیری فیزیکی: Observational, Inductive, Learning Bias',
    cropOrDomain: 'مرور جامع SciML و عملگرهای عصبی',
    labelNeed: 'طیف کامل از داده زیاد تا فیزیک قوی',
    keyEquationLatex: String.raw`\text{Physics Injection} = \{\text{Data},\; \text{Architecture},\; \text{Loss}\}`,
    summaryFa:
      'مقاله مروری شاخص Nature Reviews Physics که سه راه تزریق فیزیک به یادگیری ماشین را صورت‌بندی می‌کند: سوگیری داده‌ای (شبیه‌سازی/تقویت)، سوگیری استقرایی (ساختار معماری) و سوگیری یادگیری (تابع زیان).',
    keyNumbersFa:
      'چارچوب مرجع برای طبقه‌بندی تمام مدل‌های هیبرید کشاورزی؛ نشان می‌دهد سوگیری معماری (قید سخت) از سوگیری زیان (قید نرم) پایدارتر است.',
    limitationFa:
      'مرور مفهومی گسترده است و جزئیات تنظیم عددی مسائل کشاورزی یا سری‌های زمانی ناهم‌زمان ماهواره‌ای را پوشش نمی‌دهد.',
    khuzestanRelevanceFa:
      'به شما کمک می‌کند در فصل ۲ پایان‌نامه به‌دقت توضیح دهید چرا معماری شما از «قید نرم محض» به سمت «سوگیری ساختاری/استقرایی» (هسته رشد مشتق‌پذیر) حرکت کرده است.',
  },
  {
    id: 'lu-2021-deepxde',
    shortName: 'Lu et al. (2021) — DeepXDE',
    title: 'DeepXDE: A deep learning library for solving differential equations',
    authors: 'L. Lu, X. Meng, Z. Mao, G. E. Karniadakis',
    year: 2021,
    venue: 'SIAM Review, 63(1), 208–228',
    identifier: 'DOI: 10.1137/19M1274067',
    category: 'foundational',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'کتابخانه PINN + نمونه‌برداری تطبیقی باقیمانده (RAR)',
    cropOrDomain: 'حل PDE/IDE/fPDE روی هندسه‌های پیچیده',
    labelNeed: 'نقاط کالوکیشن تطبیقی',
    keyEquationLatex: String.raw`\mathcal{T}_{\text{new}} = \mathcal{T} \cup \arg\max_{x \in \mathcal{S}} |r_\theta(x)|`,
    summaryFa:
      'معرفی کتابخانه DeepXDE و الگوریتم نمونه‌برداری تطبیقی مبتنی بر باقیمانده (RAR) که نقاط کالوکیشن جدید را دقیقاً در جاهایی اضافه می‌کند که خطای فیزیکی بیشترین مقدار را دارد.',
    keyNumbersFa:
      'کاهش یک تا دو مرتبه بزرگی خطای L2 با همان تعداد نقاط کالوکیشن در نواحی دارای گرادیان تند.',
    limitationFa:
      'برای سری‌های زمانی نامنظم ماهواره‌ای با نویز حسگر، RAR باید با فیلتر ابر ترکیب شود تا روی نقاط پرت تمرکز نکند.',
    khuzestanRelevanceFa:
      'الهام‌بخش تمرکز وزنی روی پنجره بحرانی تیر تا شهریور (جولای–سپتامبر) در خوزستان، جایی که شیب CWSI و نرخ تبخیر بیشینه است.',
  },
  {
    id: 'cuomo-2022',
    shortName: 'Cuomo et al. (2022)',
    title: 'Scientific Machine Learning through Physics-Informed Neural Networks: Where we are and What’s next',
    authors: 'S. Cuomo, V. S. Di Cola, F. Giampaolo, G. Rozza, M. Raissi, F. Piccialli',
    year: 2022,
    venue: 'Journal of Scientific Computing, 92, 88',
    identifier: 'arXiv:2201.05624',
    category: 'foundational',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'طبقه‌بندی کامل خانواده PINN (cPINN, XPINN, vPINN, B-PINN, PINO)',
    cropOrDomain: 'فیزیک محاسباتی، مهندسی و علوم زمین',
    labelNeed: 'متغیر بر اساس خانواده مدل',
    keyEquationLatex: String.raw`\text{PINN} \to \{\text{XPINN},\; \text{vPINN},\; \text{B-PINN},\; \text{PINO}\}`,
    summaryFa:
      'جامع‌ترین نقشه راه خانواده PINN: مقایسه تجزیه دامنه (XPINN/cPINN)، فرمول‌بندی ضعیف (vPINN)، عدم‌قطعیت بیزی (B-PINN) و عملگرهای عصبی فیزیک‌مبنا (PINO/DeepONet).',
    keyNumbersFa:
      'تحلیل بیش از ۲۰۰ مقاله و جمع‌بندی مرزهای فعلی: هزینه‌بر بودن آموزش مجدد برای هر شرط مرزی جدید در PINN کلاسیک.',
    limitationFa:
      'نشان می‌دهد برای کاربردهایی که ورودی هواشناسی هر سال عوض می‌شود، مدل باید پارامتریک یا عملگر/مدل-حالت باشد، نه یک PINN تک‌مسئله.',
    khuzestanRelevanceFa:
      'توجیه علمی برای اینکه چرا برای ۴۹۰ مزرعه × ۱۲ سال خوزستان نباید ۴۹۰×۱۲ PINN جداگانه آموزش داد، بلکه باید مدل حالت-فضا یا هیبرید پارامتریک ساخت.',
  },

  // ================= PATHOLOGIES & EXPERT TRAINING =================
  {
    id: 'krishnapriyan-2021',
    shortName: 'Krishnapriyan et al. (2021)',
    title: 'Characterizing possible failure modes in physics-informed neural networks',
    authors: 'A. S. Krishnapriyan, A. Gholami, S. Zhe, R. M. Kirby, M. W. Mahoney',
    year: 2021,
    venue: 'NeurIPS 2021',
    identifier: 'arXiv:2109.01050',
    category: 'pathology',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'آسیب‌شناسی شکست PINN + Curriculum و Sequence-to-Sequence',
    cropOrDomain: 'معادلات همرفت، واکنش و پخش با ضرایب بزرگ',
    labelNeed: 'مسئله مستقیم بدون داده داخلی',
    keyEquationLatex: String.raw`u_t + \beta u_x = 0 \implies \text{Loss landscape becomes ill-conditioned as } \beta \uparrow`,
    summaryFa:
      'مقاله تحول‌آفرین NeurIPS که نشان داد حتی با معماری پرظرفیت، بهینه‌ساز PINN در مسائل همرفتی/واکنشی سفت شکست می‌خورد چون قید نرم چشم‌انداز زیان را به‌شدت ناهموار و بدحالت می‌کند؛ و آموزش مرحله‌ای (Curriculum) و بازه-به-بازه (Seq2Seq) را پیشنهاد کرد.',
    keyNumbersFa:
      'کاهش خطای نسبی از >50% به ~1–2% با شکستن دامنه زمانی به پنجره‌های متوالی به‌جای حل یک‌جا.',
    limitationFa:
      'نیازمند زمان‌بندی دقیق مرحله‌ای است و خطا در مرز پنجره‌های زمانی می‌تواند انباشته شود.',
    khuzestanRelevanceFa:
      'دقیقاً توضیح می‌دهد چرا مدل‌سازی یک فصل ۲۱۰ روزه نیشکر یا معادله سفت ریچاردز با یک PINN خام ساده گیر می‌افتد و چرا انتگرال‌گیری علّی مرحله‌به‌مرحله برتر است.',
  },
  {
    id: 'wang-ntk-2022',
    shortName: 'Wang, Yu & Perdikaris (2022)',
    title: 'When and why PINNs fail to train: A neural tangent kernel perspective',
    authors: 'S. Wang, X. Yu, P. Perdikaris',
    year: 2022,
    venue: 'Journal of Computational Physics, 449, 110768',
    identifier: 'arXiv:2007.14527',
    category: 'pathology',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'تحلیل نظری NTK + وزن‌دهی تطبیقی',
    cropOrDomain: 'نظریه همگرایی PINN و بایاس طیفی',
    labelNeed: 'تئوری عمومی تمام PINNها',
    keyEquationLatex: String.raw`\lambda_u = \frac{\operatorname{Tr}(\mathbf{K})}{\operatorname{Tr}(\mathbf{K}_{uu})},\quad \lambda_r = \frac{\operatorname{Tr}(\mathbf{K})}{\operatorname{Tr}(\mathbf{K}_{rr})}`,
    summaryFa:
      'اثبات ریاضی علت شکست آموزش PINN با هسته مماس عصبی (NTK): مقادیر ویژه ماتریس NTK برای زیان داده و زیان PDE سرعت همگرایی کاملاً متفاوتی دارند و یکی دیگری را فلج می‌کند.',
    keyNumbersFa:
      'اختلاف چندین مرتبه بزرگی در مقادیر ویژه NTK؛ الگوریتم وزن‌دهی NTK خطای L2 را تا ۱۰۰ برابر کاهش داد.',
    limitationFa:
      'محاسبه دقیق ماتریس کامل NTK پرهزینه است و در عمل با نرم گرادیان‌ها تقریب زده می‌شود.',
    khuzestanRelevanceFa:
      'تفسیر ریاضی دقیق یافته E4 در ریپوی `PINN` شما: وقتی سهم زیان فیزیکی زیر ۰٫۲٪ کل زیان باشد، Tr(K_phys) در برابر Tr(K_data) ناچیز است و شبکه عملاً یک مدل داده‌محور خالص می‌ماند!',
  },
  {
    id: 'wang-expert-2023',
    shortName: 'Wang et al. (2023) — Expert’s Guide',
    title: 'An Expert’s Guide to Training Physics-Informed Neural Networks',
    authors: 'S. Wang, S. Sankaran, H. Wang, P. Perdikaris',
    year: 2023,
    venue: 'arXiv Preprint (JAIS / JAX-PI Benchmark)',
    identifier: 'arXiv:2308.08468',
    category: 'pathology',
    originTag: 'مرجع بنیادین PINN',
    paradigm: 'چک‌لیست جامع بهترین روش‌ها: Nondim + RFF + Causal + GradNorm',
    cropOrDomain: 'معیارهای استاندارد PDEهای خطی و آشوبناک',
    labelNeed: 'دستورالعمل عملی مهندسی PINN',
    keyEquationLatex: String.raw`\text{Best Practice} = \text{Nondim} + \text{RFF} + \text{Modified MLP} + \text{Causal } w_i`,
    summaryFa:
      'دفترچه راهنمای عملی آموزش PINNهای مدرن: بی‌بعدسازی متغیرها (Nondimensionalization)، ویژگی‌های فوریه (RFF)، معماری Modified MLP با گیت، توازن گرادیان و آموزش علّی زمانی.',
    keyNumbersFa:
      'حل دقیق معادلات پیچیده‌ای مثل Kuramoto–Sivashinsky و Navier–Stokes که PINN کلاسیک در آن‌ها خطای ۱۰۰٪ داشت.',
    limitationFa:
      'متمرکز بر PDEهای پیوسته کلاسیک است؛ در مسائل سنجش از دور باید با ناهم‌زمانی حسگر و عدم‌قطعیت مشاهدات ترکیب شود.',
    khuzestanRelevanceFa:
      'اصل اول این مقاله یعنی «بی‌بعدسازی» دقیقاً دلیل طراحی حالت نسبی B ∈ [0, 1] در PISSM شما به جای مقادیر خام بی‌مقیاس است.',
  },

  // ================= AGRI-PINN & HYBRID CROP MODELS (FROM USER'S PINN REPO) =================
  {
    id: 'agripinn-2026',
    shortName: 'AgriPINN — Shi et al. (2026)',
    title: 'AgriPINN: A Process-Informed Neural Network for Interpretable and Scalable Crop Biomass Prediction Under Water Stress',
    authors: 'Y. Shi, L. Han, X. Zhang, T. Sobeih, T. Gaiser, N. H. Thuy, D. Behrend, A. K. Srivastava, K. Halder, F. Ewert',
    year: 2026,
    venue: 'arXiv Preprint (در ریپوی PINN شما — Research/27 #10)',
    identifier: 'arXiv:2601.16045',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'Deep Spatio-Temporal Backbone + جریمه تفاضلی LINTUL5 ODE',
    cropOrDomain: 'زیست‌توده بالای زمین (AGB) تحت تنش آبی — ۶۰ سال × ۳۹۷ منطقه آلمان + آزمایش آبیاری',
    labelNeed: 'پیش‌آموزش با شبیه‌سازی/داده گسترده + تنظیم روی برچسب AGB مزرعه (تنش آبی بدون برچسب)',
    keyEquationLatex: String.raw`\operatorname{AGB}(\mathbf{p},t+1) = \operatorname{AGB}(\mathbf{p},t) + \operatorname{RUE}\cdot I_{\text{int}}\cdot F_W`,
    summaryFa:
      'معماری شاخص AgriPINN که معادله روزانه رشد زیست‌توده مدل LINTUL5 را به‌صورت جریمه تفاضلی مشتق‌پذیر (شبه-تیخونوف) به ستون فقرات مکانی-زمانی اضافه می‌کند و متغیرهای پنهان LAI، PAR جذب‌شده، RUE و ضریب تنش آبی F_W را بدون نظارت مستقیم استخراج می‌کند.',
    keyNumbersFa:
      'کاهش خطای RMSE تا ۴۳٪ نسبت به ConvLSTM-ViT، SLTF، CNN-Transformer و خود مدل فرآیندی LINTUL5.',
    limitationFa:
      'نیازمند برچسب زیست‌توده (AGB) برای نظارت اصلی است و شناسایی‌پذیری یکتای عامل تنش پنهان F_W (تله هم‌ارزی بین RUE و F_W) به‌طور قطعی اثبات نشده است.',
    khuzestanRelevanceFa:
      'الگوی مستقیم برای ساختاردهی رشد زیست‌توده نیشکر با RUE و F_W، اما برای خوزستان بدون برچسب AGB باید با مشاهدات نوری/حرارتی HLS و قید شناسایی‌پذیری (فصل ۶) تطبیق داده شود.',
  },
  {
    id: 'cao-2026',
    shortName: 'Cao et al. (2026)',
    title: 'Physics-guided deep learning for crop yield estimation',
    authors: 'B. Cao, L. Yu, L. Zhong, S. Qiao, S. Tan, X. Huang, H. Wang',
    year: 2026,
    venue: 'European Journal of Agronomy, 172, 127850 (متن کامل در PINN/Papers)',
    identifier: 'DOI: 10.1016/j.eja.2025.127850',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'سه‌لایه: لایه فیزیکی LUE/GPP + زیان موازنه جرم کربن + CNN-LSTM',
    cropOrDomain: 'عملکرد گندم در سطح شهرستان‌های چین (۲۰۰۰–۲۰۱۹)',
    labelNeed: 'داده سنجش از دور + اقلیم + برچسب عملکرد شهرستانی',
    keyEquationLatex: String.raw`\mathrm{GPP} = \mathrm{LUE}(T, \mathrm{VPD})\cdot \mathrm{PAR}\cdot \mathrm{fPAR},\qquad \mathcal{L}_{\text{carbon}} = \|\Delta \mathrm{LAI} - f_{\text{alloc}}(\mathrm{GPP})\|^2`,
    summaryFa:
      'فیزیک را هم‌زمان به سه روش تزریق می‌کند: (۱) تبدیل مدل بهینه LUE-GPP به یک لایه داخلی شبکه، (۲) افزودن زیان موازنه جرم کربن برای مقید کردن LAI، و (۳) دانش پیشین زراعی در کنار CNN-LSTM هفتگی.',
    keyNumbersFa:
      'حداکثر NRMSE زیر ۲۵٪ در همه آزمون‌ها؛ کاهش میانگین RMSE تا ۱۵٪ در تست خروج یک استان یا یک سال (LOYO/LOPO) نسبت به مدل‌های مرسوم.',
    limitationFa:
      'حساس به انتخاب معماری، در مقیاس شهرستانی (نه مزرعه‌ای/پیکسلی) و بدون مدل‌سازی شوری خاک یا مدیریت آبیاری جویچه‌ای.',
    khuzestanRelevanceFa:
      'ایده «تبدیل معادله به لایه شبکه + قید موازنه جرم» نشان می‌دهد ترکیب سوگیری معماری و زیان، تعمیم بین‌سالی (LOYO) را به‌طور معناداری بهبود می‌بخشد.',
  },
  {
    id: 'dmc-mtl-2026',
    shortName: 'DMC-MTL — Solow et al. (2026)',
    title: 'A Hybrid Modeling Framework for Crop Prediction Tasks via Dynamic Parameter Calibration and Multi-Task Learning',
    authors: 'W. Solow, P. Pesantez-Cabrera, M. Keller, L. Khot, S. Saisubramanian, A. Fern',
    year: 2026,
    venue: 'Proc. IJCAI-26, 7428–7436 (در ریپوی PINN شما — Research/27 #5)',
    identifier: 'arXiv:2603.15411',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'GRU چندوظیفه‌ای → پیش‌بینی پارامترهای کران‌دار روزانه ω_t برای مدل فرآیندی مشتق‌پذیر',
    cropOrDomain: 'فنولوژی و سرمادوستی (۳۲ رقم، ۱۹۸۸–۲۰۲۵) + PyTorch WOFOST گندم',
    labelNeed: 'مراحل فنولوژی برچسب‌دار / مشاهدات پراکنده درون‌فصل',
    keyEquationLatex: String.raw`\omega_t = \mathrm{Scale}_{[\omega_{\min},\omega_{\max}]}\!\big(\tanh(\mathrm{GRU}(w_t, e_{\text{cultivar}}))\big) \;\longrightarrow\; x_{t+1} = \mathcal{M}_{\text{phys}}(x_t, \omega_t)`,
    summaryFa:
      'به‌جای آنکه شبکه عصبی خروجی حالت را مستقیم حدس بزند، فقط بردار پارامتر روزانه کران‌دار ω_t را برای یک مدل فرآیندی مشتق‌پذیر تولید می‌کند و یک شبکه خطایاب (Error Encoding) اصلاحات درون‌فصل را اعمال می‌کند.',
    keyNumbersFa:
      'RMSE فنولوژی ۷٫۶۳ روز در برابر ۱۸٫۵۸ (مدل فرآیندی)، ۸٫۱۶ (Deep-MTL) و ۸٫۶۱ (PINN). در اقلیم دیده‌نشده: **۸٫۸ روز در برابر ۹۶٫۲ (Deep-MTL) و ۶۰٫۵ (PINN)!**',
    limitationFa:
      'مدل‌های فرآیندی آزموده‌شده ساده‌اند و فاقد کمّی‌سازی عدم‌قطعیت هستند.',
    khuzestanRelevanceFa:
      'یکی از مهم‌ترین درس‌های کل دوره برای پایان‌نامه شما: پیش‌بینی *پارامترهای کران‌دار* درون مدل فیزیکی در اقلیم دیده‌نشده (سال‌های خشک خوزستان / LOYO) به‌مراتب مقاوم‌تر از PINN با قید نرم است!',
  },
  {
    id: 'differland-2024',
    shortName: 'DifferLand — Fang & Gentine (2024)',
    title: 'Exploring Optimal Complexity for Water Stress Representation in Terrestrial Carbon Models: A Hybrid-Machine Learning Model Approach',
    authors: 'J. Fang, P. Gentine',
    year: 2024,
    venue: 'Journal of Advances in Modeling Earth Systems (JAMES), 16(12) (Research/27 #12)',
    identifier: 'DOI: 10.1029/2024MS004308',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'مدل فرآیندی مشتق‌پذیر + شبکه عصبی کوچک تک‌متغیره برای تابع تنش آبی',
    cropOrDomain: 'شارهای کربن و آب (ET, GPP, Reco, LAI) در ۱۶ ایستگاه FLUXNET',
    labelNeed: 'مشاهدات چندخروجی از یک حالت فیزیکی مشترک',
    keyEquationLatex: String.raw`K_s^{\text{learned}}(D_t) \xrightarrow{\text{converges}} \text{Piecewise-Linear FAO-56 Shape}`,
    summaryFa:
      'فقط تابع مجهول محدودیت آب خاک را درون یک مدل مشتق‌پذیر با یک شبکه عصبی جایگزین کرد و دید که شبکه تک‌متغیره ساده به شکل تکه‌ای-خطی اشباع‌شونده (دقیقاً شبیه Ks در FAO-56) همگرا می‌شود؛ در حالی که شبکه‌های بزرگ‌تر دچار بیش‌برازش و هم‌ارزی (Equifinality) می‌شوند!',
    keyNumbersFa:
      'بهترین تعادل دقت و تعمیم با کمترین پیچیدگی (یک تابع 1D یکنوا) روی هر ۴ خروجی ET، GPP، Reco و LAI.',
    limitationFa:
      'آزموده‌شده در مقیاس برج‌های شار (FLUXNET)؛ تعمیم به مقیاس پیکسلی بدون برج شار نیازمند پروکسی‌های ماهواره‌ای است.',
    khuzestanRelevanceFa:
      'تأیید مستقیم طراحی «هیبرید کم‌حجم» (Frugal Hybrid) در ریپوی شما: بخش یادگیرنده تنش را کوچک و یکنوا نگه دارید تا سیگنال تنش آبی و شوری را در پارامترهای اضافی گم نکند.',
  },
  {
    id: 'safy-sugar-2025',
    shortName: 'SAFY-Sugar — Xu et al. (2025)',
    title: 'Estimation of sugarcane biomass from Sentinel-2 leaf area index using an improved SAFY model (SAFY-Sugar)',
    authors: 'J. Xu, X. Du, T. Dong, Q. Li, Y. Zhang, H. Wang, M. Liu, J. Zhu, J. Yang',
    year: 2025,
    venue: 'Int. J. Applied Earth Observation and Geoinformation, 140, 104570 (Research/27 #14)',
    identifier: 'DOI: 10.1016/j.jag.2025.104570',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'مدل سبک روزانه SAFY (LUE) + ماژول تخصیص دمایی ساقه نیشکر + هم‌گراسازی LAI',
    cropOrDomain: 'زیست‌توده و عملکرد نیشکر (گوانگشی چین، Sentinel-2)',
    labelNeed: 'LAI بازیابی‌شده از Sentinel-2 + بهینه‌سازی پارامتر',
    keyEquationLatex: String.raw`\Delta \mathrm{DAM} = \mathrm{ELUE}\cdot \mathrm{Rg}\cdot \epsilon_c \cdot (1 - e^{-k\cdot\mathrm{LAI}})\cdot F_T(T),\quad \Delta \mathrm{Stalk} = P_{\text{stalk}}(T)\cdot \Delta \mathrm{DAM}`,
    summaryFa:
      'بهبود مدل سبک و روزانه SAFY مخصوص نیشکر با افزودن ماژول تخصیص زیست‌توده به ساقه وابسته به دما و هم‌گراسازی سری زمانی LAI ماهواره Sentinel-2.',
    keyNumbersFa:
      'زیست‌توده ساقه با R² = 0.94 (nRMSE 26.1% در برابر 32.7% در SAFY پایه)؛ با ماژول پیش‌بهینه‌شده R² = 0.98 (nRMSE 14.3%)؛ خطای عملکرد منطقه‌ای 6.6%.',
    limitationFa:
      'نسخه پایه SAFY-Sugar بیلان آب و شوری خاک ندارد و به دقت بازیابی LAI وابسته است.',
    khuzestanRelevanceFa:
      'در `Research/27` به‌عنوان **قابل‌استفاده‌ترین هسته فرآیندی سبک نیشکر برای اجرای روی CPU** انتخاب شده؛ با افزودن بیلان آب FAO-56 و قید شوری مزارع امیرکبیر، هسته‌ای فوق‌العاده برای پایان‌نامه می‌سازد.',
  },
  {
    id: 'neuralcrop-2026',
    shortName: 'NeuralCrop — Lin et al. (2025/2026)',
    title: 'NeuralCrop: Combining physics and machine learning for improved crop modelling',
    authors: 'Y. Lin, S. Bathiany, M. Badri, M. Gelbrecht, P. Hess, B. Groenke, J. Heinke, C. Müller, N. Boers',
    year: 2026,
    venue: 'arXiv Preprint (در ریپوی PINN شما — Research/27 #6)',
    identifier: 'arXiv:2512.20177',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'بازنویسی مشتق‌پذیر LPJmL با اجزای ML داخلی (Multi-Output State)',
    cropOrDomain: 'شبکه جهانی گندم اروپا و ذرت آمریکا',
    labelNeed: 'تنظیم روی مشاهدات فیزیولوژیکی برج شار (بدون برچسب عملکرد!)',
    keyEquationLatex: String.raw`\text{Supervise }(\mathrm{GPP}, \mathrm{ET}) \;\Longrightarrow\; \text{Emergent Skill on Unseen Yield Anomalies}`,
    summaryFa:
      'بازنویسی مشتق‌پذیر مدل جهانی LPJmL با اجزای یادگیری ماشین و تنظیم روی شارهای کربن/آب؛ نشان داد نظارت بر متغیرهای فیزیولوژیکی، پیش‌بینی ناهنجاری عملکرد را بدون آموزش مستقیم روی عملکرد بهبود می‌دهد!',
    keyNumbersFa:
      'کاهش ۳۲٫۶ تا ۴۵٫۲٪ خطای nRMSE شارهای روزانه؛ بهبود همبستگی ناهنجاری عملکرد در ۷۱٫۴٪ اراضی گندم اروپا و ۸۴٫۰٪ ذرت آمریکا؛ ~۱۰۰ برابر سریع‌تر از CPU LPJmL.',
    limitationFa:
      'مقیاس شبکه‌ای درشت، وابسته به داده برج‌های شار و نیازمند GPU.',
    khuzestanRelevanceFa:
      'قوی‌ترین پشتوانه علمی برای اصل معماری `Research/25` شما: ساخت «هسته مستقل وضعیت رشد فیزیولوژیکی» که بدون برچسب مستقیم تنش/عملکرد، کاربردهای پایین‌دستی متعدد را پشتیبانی می‌کند.',
  },
  {
    id: 'prosail-vae-2024',
    shortName: 'PROSAIL-VAE — Zérah et al. (2024)',
    title: 'Physics-constrained deep learning for biophysical parameter retrieval from Sentinel-2 images: Inversion of the PROSAIL model',
    authors: 'Y. Zérah, S. Valero, J. Inglada',
    year: 2024,
    venue: 'Remote Sensing of Environment, 312, 114309 (در thesis_research شما)',
    identifier: 'DOI: 10.1016/j.rse.2024.114309',
    category: 'agri_hybrid',
    originTag: 'ریپوی thesis_research شما',
    paradigm: 'رمزگشای فیزیکی مشتق‌پذیر (Self-Supervised Physics-in-the-Decoder VAE)',
    cropOrDomain: 'وارون‌سازی بازتابندگی Sentinel-2 برای ۱۱ متغیر بیوفیزیکی (LAI, Cab, Cw, ...)',
    labelNeed: 'کاملاً خودنظارتی روی تصاویر واقعی بی‌برچسب Sentinel-2 (صفر برچسب آموزشی!)',
    keyEquationLatex: String.raw`\mathcal{L} = \mathcal{L}_{\text{rec}}\!\big(\rho_{\text{S2}},\, \mathrm{PROSAIL}(\mathbf{z})\big) + \beta_{\text{KL}}\,\mathrm{KL}(q_\phi(\mathbf{z}|\rho)\,\|\,p(\mathbf{z}))`,
    summaryFa:
      'یک رمزگذار خودکار تغییراتی (VAE) که رمزگشای آن مدل انتقال تابش مشتق‌پذیر PROSAIL است. بدون هیچ داده شبیه‌سازی‌شده یا برچسب زمینی، فقط با تصاویر واقعی Sentinel-2 آموزش می‌بیند و توزیع نرمال بریده‌شده ۱۱ متغیر فیزیکی را با عدم‌قطعیت برمی‌گرداند.',
    keyNumbersFa:
      'نصف کردن خطای کلروفیل تاج CCC (۴۲٫۳۳ در برابر ۸۸٫۰۸ در محصول عملیاتی SNAP) و RMSE=1.16 برای LAI با صفر برچسب آموزشی؛ پوشش عدم‌قطعیت PICP=0.95.',
    limitationFa:
      'تک‌تاریخی (بدون دینامیک زمانی) و بدون باند حرارتی (TIR)؛ قید KL شدید روی همه متغیرها دقت را کاهش داد (درس «پیشین‌های ملایم»).',
    khuzestanRelevanceFa:
      'الگوی طلایی برای یادگیری بدون برچسب در خوزستان: به‌جای تولید دیتاست مصنوعی شکننده، می‌توان مدل فیزیکی را در رمزگشا گذاشت و روی تصاویر واقعی HLS آموزش داد.',
  },
  {
    id: 'miranda-2025',
    shortName: 'Miranda et al. (2024/2025)',
    title: 'Informed Learning for Estimating Drought Stress at Fine-Scale via Evapotranspiration Proxy',
    authors: 'M. Miranda, M. Charfuelan, A. Dengel et al.',
    year: 2025,
    venue: 'NeurIPS Climate Workshop 2024 / arXiv:2510.18648 (در thesis_research و PINN شما)',
    identifier: 'arXiv:2510.18648',
    category: 'agri_hybrid',
    originTag: 'ریپوی thesis_research شما',
    paradigm: 'PG-LSTM + Attention با معادله FAO-56 و قید 0 ≤ ETa ≤ ETx',
    cropOrDomain: 'تنش خشکی و عملکرد غلات در مقیاس ۱۰ متر (Sentinel-2 + هواشناسی)',
    labelNeed: 'برچسب عملکرد پیکسلی (ETa و Ky به‌صورت پنهان بدون برچسب یاد گرفته می‌شوند)',
    keyEquationLatex: String.raw`0 \le \widehat{ET}_a \le ET_x,\qquad \mathcal{L}_{\text{yield}} = \mathrm{MSE}\!\left(Y,\; Y_x\Big[1 - \hat{K}_y\big(1 - \tfrac{\widehat{ET}_a}{ET_x}\big)\Big]\right)`,
    summaryFa:
      'تخمین پنهان ETa در مقیاس ۱۰ متر و ضریب حساسیت متغیر با مرحله رشد Ky از طریق تعبیه معادله پاسخ عملکرد FAO-56 در تابع زیان؛ به همراه آنسامبل ۱۰ عضوی برای عدم‌قطعیت.',
    keyNumbersFa:
      'R² = 0.82 (در برابر 0.73 برای Transformer و 0.80 برای LSTM ساده)؛ ثابت کردن Ky روی 1.05 دقت را به 0.74 سقوط داد (~8% افت). اما انتقال به سال دیده‌نشده (LOYO) برای همه مدل‌ها ضعیف بود (بهترین R² = 0.41).',
    limitationFa:
      'نیازمند نقشه عملکرد پیکسلی برای آموزش، عدم وجود شوری خاک، و شکست در انتقال بین‌سالی (LOYO).',
    khuzestanRelevanceFa:
      'هم الگوی قید [0, ETx] را برای خوزستان می‌دهد و هم دقیقاً شکاف انتقال بین‌سالی (LOYO) را کمّی می‌کند که رویکرد فیزیک-مبنای بدون برچسب شما آن را نشانه رفته است.',
  },
  {
    id: 'paciolla-2025',
    shortName: 'Paciolla, Corbari et al. (2025)',
    title: 'Salinity stress and water availability inferred from satellite leaf area index assimilated into a water-energy-crop model',
    authors: 'N. Paciolla, C. Corbari et al.',
    year: 2025,
    venue: 'Precision Agriculture, 26, 91 (در ریپوی PINN شما — Research/29 #12)',
    identifier: 'DOI: 10.1007/s11119-025-10279-5',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'هم‌گراسازی LAI و LST در مدل جفت‌شده موازنه آب-انرژی (FEST-EWB) + SAFY',
    cropOrDomain: 'استنتاج هم‌زمان شوری و کم‌آبی درون‌مزرعه‌ای از پسماند LAI و LST',
    labelNeed: 'نقشه شوری لازم نیست (به‌عنوان ضریب تنش از پسماند استنتاج می‌شود)',
    keyEquationLatex: String.raw`\text{Observed LAI} - \text{Weather-Driven SAFY LAI} \;\Longrightarrow\; \text{Latent Salinity/Water Multiplier}`,
    summaryFa:
      'نشان داد با هم‌گراسازی LAI و دمای سطح ماهواره (LST) در مدل جفت‌شده FEST-EWB+SAFY، می‌توان ناهمگنی درون‌مزرعه‌ای ناشی از عمق سفره آب زیرزمینی و شوری خاک را بدون داشتن نقشه شوری بازسازی کرد.',
    keyNumbersFa:
      'بازتولید الگوی مکانی عملکرد با دقتی قابل مقایسه با مدلی که نقشه اندازه‌گیری‌شده شوری در اختیار داشت.',
    limitationFa:
      'آزموده‌شده روی یک مزرعه ذرت با مدل محاسباتی سنگین.',
    khuzestanRelevanceFa:
      'مستقیم‌ترین شاهد ادبیات برای رویکرد `Research/25` شما: استخراج «عامل محدودکننده رشد» از شکاف بین تاج مشاهده‌شده و مسیر مورد انتظار هواشناسی.',
  },
  {
    id: 'yu-2025-rs-review',
    shortName: 'Yu et al. (2025)',
    title: 'From Physics to Foundation Models: A Review of AI-Driven Quantitative Remote Sensing Inversion',
    authors: 'Z. Yu, M. Y. Idna Idris, H. Wang, P. Wang, J. Chen, K. Wang',
    year: 2025,
    venue: 'arXiv Preprint (در thesis_research شما)',
    identifier: 'arXiv:2507.09081',
    category: 'agri_hybrid',
    originTag: 'ریپوی thesis_research شما',
    paradigm: 'تکامل سه‌نسلی: مدل‌های فیزیکی (RTM) → یادگیری عمیق/PINN → مدل‌های پایه (FM)',
    cropOrDomain: 'وارون‌سازی کمی سنجش از دور (LAI, ET, رطوبت خاک, LST, AGB)',
    labelNeed: 'تحلیل شکاف کمبود برچسب و تغییر دامنه (Domain Shift)',
    keyEquationLatex: String.raw`\text{Physics RTM} \;\longrightarrow\; \text{PINN / Hybrid} \;\longrightarrow\; \text{Physics-Guided Foundation Models}`,
    summaryFa:
      'مروری بر وارون‌سازی متغیرهای پیوسته سطح زمین؛ نشان می‌دهد مدل‌های پایه فعلی (SatMAE, GFM, mmEarth) تقریباً هیچ قید فیزیکی در پیش‌آموزش ندارند و برای متغیرهایی مثل ET هنوز مدل پایه بالغی وجود ندارد.',
    keyNumbersFa:
      'کمبود برچسب زمینی و انتقال بین‌منطقه‌ای/بین‌سالی را دو گلوگاه اصلی کل حوزه وارون‌سازی کمی معرفی می‌کند.',
    limitationFa:
      'مرور کیفی است و پوشش مدل‌های سری زمانی (SITS) و تشخیص ناهنجاری در آن محدود است.',
    khuzestanRelevanceFa:
      'جایگاه پژوهشی پایان‌نامه شما را در فصل مقدمه تثبیت می‌کند: پر کردن شکاف «فقدان قید فیزیکی در مدل‌های سری زمانی چندحسگره کم‌برچسب».',
  },
  {
    id: 'kgml-torchcrop-2025',
    shortName: 'KGML-DA / diffWOFOST / torchcrop (2025–2026)',
    title: 'Differentiable Crop Ecosystems: KGML-DA (EnKF), diffWOFOST & torchcrop (LINTUL-5)',
    authors: 'DigitalAgUMN; Athanasiadis et al. (WUR); geonextgis; Senti et al. (2026)',
    year: 2026,
    venue: 'Zenodo / GitHub / arXiv:2608.14281 (در ریپوی PINN شما — Research/27 #3,7,8,16)',
    identifier: 'DOI: 10.5281/zenodo.17474960',
    category: 'agri_hybrid',
    originTag: 'ریپوی PINN شما',
    paradigm: 'اکوسیستم مدل‌های محصول کاملاً مشتق‌پذیر در PyTorch + قید شکل تک‌مدال',
    cropOrDomain: 'ذرت، سویا، گندم (و ابزارهای پایه قابل تطبیق روی CPU برای نیشکر)',
    labelNeed: 'هم‌گراسازی EnKF یا قید شکل روی سری‌های پراکنده ماهواره',
    keyEquationLatex: String.raw`\text{ParameterNet} + \text{LearnedStressFactor} + \mathcal{L}_{\text{unimodal}}(\widehat{\mathrm{LAI}})`,
    summaryFa:
      'ابزارهای مدرن PyTorch که مدل‌های کلاسیک (WOFOST، LINTUL-5، ecosys) را مشتق‌پذیر می‌کنند، همراه با قید ارزان «شکل تک‌مدال» (Senti 2026) برای جلوگیری از نوسان غیرواقعی بین مشاهدات ابری.',
    keyNumbersFa:
      'KGML-DA خطای عملکرد را ۲۶٫۵ تا ۳۶٫۲٪ کاهش داد و ۷۰۰۰ برابر سریع‌تر اجرا شد؛ Senti 2026 روی ۲۰ میلیون پیکسل به R² > 0.8 رسید.',
    limitationFa:
      'هیچ‌کدام به‌صورت آماده پارامترهای چرخه راتون نیشکر خوزستان را ندارند و برخی کلیدهای گسسته WOFOST گرادیان صفر دارند.',
    khuzestanRelevanceFa:
      'جعبه ابزار مهندسی برای پیاده‌سازی سبک CPU در پایان‌نامه شما (قلاب‌های LearnedStressFactor و قید تک‌مدال برای HLS).',
  },

  // ================= DR. SAEID HAMZEH & KHUZESTAN SUGARCANE =================
  {
    id: 'hamzeh-2013-2016',
    shortName: 'Hamzeh et al. (2013, 2016) ★ استاد راهنما',
    title: 'Assessing the accuracy of hyperspectral and multispectral satellite imagery for categorical and quantitative mapping of salinity stress in sugarcane fields',
    authors: 'S. Hamzeh, A. A. Naseri, S. K. AlaviPanah, H. Bartholomeus, M. Herold',
    year: 2016,
    venue: 'Int. J. Applied Earth Observation and Geoinformation (2013: Vol. 21, 282–290; 2016: Vol. 52, 412–421)',
    identifier: 'DOI: 10.1016/j.jag.2016.06.024',
    category: 'khuzestan_hamzeh',
    originTag: 'مطالعه استاد راهنما (دکتر حمزه)',
    paradigm: 'شاخص‌های تنش شوری و آب (SWSI، لبه قرمز Vogelmann) — Hyperion در برابر Landsat',
    cropOrDomain: 'تنش شوری خاک ناحیه ریشه در مزارع نیشکر خوزستان',
    labelNeed: 'نمونه‌برداری ECe خاک مزرعه برای کالیبراسیون و اعتبارسنجی',
    keyEquationLatex: String.raw`\text{Salinity Stress } (EC_e) \;\perp\text{ in time}\; \text{Water Stress (fast episodic)} \quad \text{but confounded in single-date spectra}`,
    summaryFa:
      'پژوهش‌های مرجع دکتر سعید حمزه و همکاران روی مزارع نیشکر خوزستان که دقت تصاویر ابرطیفی Hyperion و چندطیفی Landsat را در نقشه‌برداری طبقه‌ای و کمی شوری خاک (ECe) مقایسه کردند و شاخص‌های SWSI را ارزیابی نمودند.',
    keyNumbersFa:
      'دقت طبقه‌بندی شوری در Landsat برابر **۸۴٫۸۴٪ (κ = 0.77)**؛ برتری Hyperion در برآورد کمی پیوسته با **RMSE ≈ 1.14–1.17 dS/m** (شاخص‌های SWSI و لبه قرمز).',
    limitationFa:
      'تحلیل مبتنی بر تک‌تصویر (Single-date) است؛ در یک تاریخ منفرد، امضای طیفی شوری و تنش آبی با هم مخلوط (Confounded) می‌شوند.',
    khuzestanRelevanceFa:
      'ستون فکری تفکیک زمانی در مدل شما: چون در تک‌تصویر آب و شوری قاطی می‌شوند، مدل فیزیک‌مبنای سری زمانی باید **شوری را محدودیت کند و پایدار در مکان (m_t)** و **کم‌آبی را اپیزودیک و همگام با چرخه آبیاری (Ks)** مدل کند!',
  },
  {
    id: 'veysi-hamzeh-2017',
    shortName: 'Veysi, Naseri, Hamzeh & Bartholomeus (2017) ★ استاد راهنما',
    title: 'A satellite based crop water stress index for irrigation scheduling in sugarcane fields',
    authors: 'S. Veysi, A. A. Naseri, S. Hamzeh, H. Bartholomeus',
    year: 2017,
    venue: 'Agricultural Water Management, 189, 70–86',
    identifier: 'DOI: 10.1016/j.agwat.2017.04.016',
    category: 'khuzestan_hamzeh',
    originTag: 'مطالعه استاد راهنما (دکتر حمزه)',
    paradigm: 'CWSI ماهواره‌ای (Idso + الگوریتم پیکسل گرم/سرد بدون نیاز به داده زمینی) با Landsat-8 TIR',
    cropOrDomain: 'برنامه‌ریزی آبیاری ۳۲ مزرعه نیشکر خوزستان (گیاهچه و راتون R1–R3، ۳۲۰ نقطه میدانی)',
    labelNeed: 'روش پیکسل گرم/سرد بی‌نیاز از کالیبراسیون میدانی (ارزیابی با ۳۲۰ نقطه IRT و VWC)',
    keyEquationLatex: String.raw`\mathrm{CWSI}_{\text{sat}} = \frac{T_c - T_{\text{cold}}}{T_{\text{hot}} - T_{\text{cold}}} \in [0, 1]`,
    summaryFa:
      'ارزیابی سه روش محاسبه CWSI در مزارع نیشکر خوزستان (Idso میدانی، Idso با باند حرارتی Landsat-8، و روش جدید پیکسل گرم/سرد کاملاً ماهواره‌ای) همراه با بررسی اثر بسته شدن تاج و سن راتون بر همبستگی با آب گیاه (VWC).',
    keyNumbersFa:
      'CWSI ماهواره‌ای در برابر میدانی: **R² = 0.49–0.85** (RMSE = 0.12–0.29)؛ همبستگی VWC–CWSI برابر **R² = 0.42–0.78** که با بسته شدن تاج قوی‌تر و با **بالا رفتن سن راتون ضعیف‌تر** می‌شود. کلاس‌های تنش بر حسب VWC: شدید 0.70–0.75، متوسط 0.75–0.80، کم 0.80–0.85.',
    limitationFa:
      'یک فصل زراعی، دوره بازگشت ۱۶ روزه Landsat، و نسبی بودن پیکسل گرم/سرد در هر صحنه (نیازمند نرمال‌سازی بین تاریخ‌ها).',
    khuzestanRelevanceFa:
      'مستقیماً وارد معادله PISSM و آزمایشگاه ۵ شما شده است: الزام مدل‌سازی اثر **سن راتون (α_{f,c})** و توجه به محدودیت نسبی‌بودن CWSI خام بین تاریخ‌های مختلف.',
  },
  {
    id: 'hajeb-hamzeh-2023',
    shortName: 'Hajeb, Hamzeh et al. (2023) ★ استاد راهنما',
    title: 'Simultaneous retrieval of sugarcane variables from Sentinel-2 data using Bayesian regularized neural network',
    authors: 'M. Hajeb, S. Hamzeh, S. K. Alavipanah, L. Neissi, J. Verrelst',
    year: 2023,
    venue: 'Int. J. Applied Earth Observation and Geoinformation, 116, 103168',
    identifier: 'DOI: 10.1016/j.jag.2022.103168',
    category: 'khuzestan_hamzeh',
    originTag: 'مطالعه استاد راهنما (دکتر حمزه)',
    paradigm: 'شبکه عصبی با منظم‌سازی بیزی (BRANN) چندخروجی هم‌زمان روی Sentinel-2',
    cropOrDomain: 'کشت و صنعت امیرکبیر خوزستان (۱۴٬۰۰۰ هکتار، ۱۳۶ نمونه، ۵ رقم، ۷ سن راتون)',
    labelNeed: '۱۳۶ نمونه میدانی LAI، رطوبت غلاف برگ (LSM)، کلروفیل (LCC) و نیتروژن (LNC)',
    keyEquationLatex: String.raw`\text{Sentinel-2 Bands} \xrightarrow{\text{BRANN (1 hidden layer, 4 neurons)}} \{\mathrm{LAI},\; \mathrm{LSM},\; \mathrm{LCC},\; \mathrm{LNC}\}`,
    summaryFa:
      'بازیابی هم‌زمان چهار متغیر کلیدی بیوفیزیکی نیشکر دقیقاً در محدوده ۱۴٬۰۰۰ هکتاری امیرکبیر خوزستان با Sentinel-2؛ اثبات اینکه بازیابی هم‌زمان چندخروجی (Multi-output) بهتر از مدل‌های جداگانه عمل می‌کند و منظم‌سازی بیزی از بیش‌برازش در داده‌های محدود جلوگیری می‌کند.',
    keyNumbersFa:
      'دقت بازیابی در امیرکبیر: **LAI RMSE = 0.48 m²/m²**، **LSM = 2.36% wb**، **LCC = 5.85 μg/cm²**، **LNC = 0.23%** با معماری فوق‌سبک ۱ لایه پنهان ۴ نورونی.',
    limitationFa:
      'وابسته به نمونه‌برداری میدانی و بدون معادلات دینامیک زمانی رشد یا قیدهای موازنه آب.',
    khuzestanRelevanceFa:
      'دو درس طلایی برای محدوده امیرکبیر: (۱) معماری کم‌حجم و منظم‌شده بر شبکه‌های سنگین برتری دارد، و (۲) بازیابی هم‌زمان چند متغیر از یک نمایش مشترک (هم‌راستا با NeuralCrop و PISSM) سازگاری فیزیکی بهتری می‌دهد.',
  },
  {
    id: 'veysi-2023-fao56',
    shortName: 'Veysi et al. (2023)',
    title: 'A new approach to estimate daily evapotranspiration, based on Landsat data and FAO56 principles',
    authors: 'S. Veysi, A. Heidari Motlagh, A. Nasrolahi, A. Safi',
    year: 2023,
    venue: 'International Journal of Remote Sensing, 44, 4727–4752 (Research/29 #9)',
    identifier: 'DOI: 10.1080/01431161.2023.2237662',
    category: 'khuzestan_hamzeh',
    originTag: 'منطقه نیشکر خوزستان',
    paradigm: 'تلفیق فیزیکی FAO-56 + SEBAL (Kc) + Landsat CWSI (Ks)',
    cropOrDomain: 'تبخیر-تعرق روزانه نیشکر در کشت و صنعت امیرکبیر خوزستان',
    labelNeed: 'Landsat LST + هواشناسی + کالیبراسیون محلی Kc',
    keyEquationLatex: String.raw`ET_a = K_s(\mathrm{CWSI})\cdot K_c^{\text{local}}\cdot ET_0`,
    summaryFa:
      'الگوی فیزیکی آماده برای امیرکبیر: استخراج Ks از CWSI حرارتی لندست، استخراج Kc محلی از SEBAL، و محاسبه روزانه ETa.',
    keyNumbersFa:
      'Kc محلی نیشکر امیرکبیر **۱۲٪ در مرحله آغازین و ۱۸٪ در میانه فصل بالاتر از جدول استاندارد FAO-56** بود؛ RMSE در برابر WaPOR برابر 8.7 mm (ده‌روزه) و 1.93 mm (ماهانه).',
    limitationFa:
      'وابسته به کیفیت LST و بازه زمانی لندست؛ تفکیک مستقیم شوری از کم‌آبی انجام نشده است.',
    khuzestanRelevanceFa:
      'ثابت می‌کند پارامترهای ثابت کتابچه‌ای FAO-56 در اقلیم خشک خوزستان بایاس دارند و باید به‌صورت محلی/یادگیرنده (Inverse PINN / DMC-MTL) کالیبره شوند.',
  },
  {
    id: 'zoratipour-2025-2026',
    shortName: 'Zoratipour et al. (2025, 2026)',
    title: 'Deriving hourly/daily CWSI via proximal sensing & Landsat–Sentinel-2 comparison in Amirkabir sugarcane',
    authors: 'E. Zoratipour, S. Veysi, A. S. Mohammadi, S. Boroomand Nasab, A. A. Naseri',
    year: 2026,
    venue: 'Ain Shams Eng. J. (2026) / Agric. Water Manage. (2025) / IJSWR (2025)',
    identifier: 'DOI: 10.1016/j.asej.2025.103903',
    category: 'khuzestan_hamzeh',
    originTag: 'منطقه نیشکر خوزستان',
    paradigm: 'حسگر مجاورتی (IRT) + تصحیح بایاس LST با ML + مقایسه L8/9 TIR با S2 SWIR',
    cropOrDomain: 'واحد کشت و صنعت امیرکبیر خوزستان (دقیقاً همان RoI شما)',
    labelNeed: 'ایستگاه‌های دماسنج مادون‌قرمز در مزرعه برای کالیبراسیون CWSI',
    keyEquationLatex: String.raw`\mathrm{CWSI}_{\text{irrigation}} \approx 0.40\text{–}0.50,\quad \text{Peaks at } 10{:}00\text{ \& }14{:}00`,
    summaryFa:
      'سه‌گانه مطالعات میدانی-ماهواره‌ای دقیقاً در مزارع امیرکبیر: تعیین آستانه آبیاری CWSI، الگوی دو‌قله روزانه تنش (هم‌زمان با گذر ۱۰:۳۰ لندست)، اثبات بایاس LST خام لندست و مقایسه همگرایی TIR لندست با شاخص SWIR سنتینل-۲.',
    keyNumbersFa:
      'آستانه آبیاری **CWSI = 0.4–0.5**؛ قوی‌ترین همبستگی با رطوبت عمق **0–90 cm**؛ پنجره بحرانی **جولای–سپتامبر**؛ CWSI حرارتی L8/9 (R²=0.78–0.92, RMSE=0.08–0.11) در برابر S2-MSI (R²=0.74–0.89, RMSE=0.14–0.15).',
    limitationFa:
      'تعداد نقاط و فصل‌های محدود؛ مدل تصحیح بایاس LST به مکان وابسته است.',
    khuzestanRelevanceFa:
      'تأییدکننده هم‌خوانی بین‌حسگره (Cross-sensor consistency) بین L30 حرارتی و S30 SWIR و تعیین‌کننده پنجره بحرانی و آستانه‌های دقیق در آزمایشگاه ۵.',
  },
  {
    id: 'motlagh-2026',
    shortName: 'Motlagh et al. (2026a, 2026b)',
    title: 'ML diagnosis of sugarcane yield variability (Water × Salinity) & satellite-derived local Ky in Amirkabir',
    authors: 'A. H. Motlagh, S. Veysi, A. S. Mohammadi, A. A. Naseri',
    year: 2026,
    venue: 'Smart Agricultural Technology (14, 102391) & Agric. Water Manage. (330, 110260)',
    identifier: 'DOI: 10.1016/j.atech.2026.102391',
    category: 'khuzestan_hamzeh',
    originTag: 'منطقه نیشکر خوزستان',
    paradigm: 'تلفیق Landsat–MODIS (STRFM) + تحلیل اثر هم‌افزایی تنش آب × شوری + استخراج Ky ده‌روزه',
    cropOrDomain: '۳۳۶ مزرعه نیشکر کشت و صنعت امیرکبیر خوزستان (شوری 1.7–8.0 dS/m)',
    labelNeed: 'داده عملکرد ۳۳۶ مزرعه + ۱۲۸ چاهک مشاهده سطح ایستابی',
    keyEquationLatex: String.raw`\text{Yield Drivers: } \mathrm{CWSI}\;(40.6\%) + \mathrm{Salinity}\;(27.1\%) + \mathrm{Age}\;(9.0\%) + \mathrm{Synergy}`,
    summaryFa:
      'کمّی‌سازی عوامل اصلی شکاف عملکرد عظیم (<40 تا >130 t/ha تحت مدیریت یکسان!) در ۳۳۶ مزرعه امیرکبیر و استخراج ضریب حساسیت محلی Ky در مقیاس ده‌روزه، ماهانه و فصلی.',
    keyNumbersFa:
      'پیش‌بینی عملکرد **R² = 0.93 (RMSE = 5.38 t/ha)**؛ سهم عوامل: **تنش آبی ۴۰٫۶٪، شوری خاک ۲۷٫۱٪، سن محصول ۹٫۰٪** + اثر هم‌افزایی شدید آب×شوری به‌ویژه در راتون‌ها. میانگین فصلی **Ky = 1.05** (در برابر 1.2 FAO) و اوج حساسیت در **اوایل جولای با Ky > 1.82**!',
    limitationFa:
      'مدل Random Forest داده‌محور نیازمند برچسب عملکرد و داده‌های خاک/چاهک؛ بدون معادله دینامیک پیوسته-زمان.',
    khuzestanRelevanceFa:
      'مهم‌ترین سند کمّی توجیه مسئله پایان‌نامه شما: آب و شوری روی هم نزدیک ۶۸٪ واریانس عملکرد امیرکبیر را می‌سازند و اثر هم‌افزایی مخرب دارند — پس هر مدل رشد نیشکر خوزستان باید هر دو را جداگانه و با تعامل ببیند.',
  },
];

export const PAPER_LIBRARY: PaperRecord[] = [
  ...BASE_PAPERS,
  ...EXTENDED_PAPERS,
];
