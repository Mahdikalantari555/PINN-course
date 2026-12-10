import { InteractiveEquation } from './types';

export const EXTENDED_EQUATIONS: InteractiveEquation[] = [
  // Chapter 8: Core Physical Models
  {
    id: 'eq_monteith_beer',
    chapterId: 8,
    titleFa: 'قانون بهره‌وری نوری مونتیث و قانون تضعیف تابش بیر–لامبرت',
    titleEn: 'Monteith LUE & Beer-Lambert Canopy Interception',
    sourceCitation: 'Monteith (1972) · Sinclair & Muchow (1999)',
    intuitionSummary:
      'گیاه مثل یک پنل خورشیدی زنده عمل می‌کند: قانون بیر–لامبرت نشان می‌دهد چه کسری از نور خورشید به برگ‌ها برخورد کرده و جذب می‌شود (fAPAR)، و مدل مونتیث آن نور جذب‌شده را با بهره‌وری تبدیل نوری (RUE) و تعدیلگرهای تنش دما و آب به زیست‌توده خشک روزانه تبدیل می‌کند.',
    latex: String.raw`\frac{dB}{dt} = \varepsilon_{\text{RUE}} \cdot \underbrace{I_0(t)\cdot\left(1 - e^{-k\,\mathrm{LAI}(t)}\right)}_{\mathrm{APAR}(t)} \cdot f_T(T) \cdot K_s(\theta) \cdot m_{\text{sal}}`,
    symbols: [
      {
        id: 'eps_rue',
        symbolLatex: String.raw`\varepsilon_{\text{RUE}}`,
        nameFa: 'کارایی مصرف تابش (RUE)',
        intuition: 'میزان زیست‌توده خشک تولیدشده به ازای هر مگاژول نور جذب‌شده؛ در گیاهان C4 مثل نیشکر بسیار بالاتر از C3ها (حدود 1.7 تا 2.1 g/MJ) است.',
        mathRole: 'ضریب تبدیل انرژی تابشی به ماده خشک.',
        unitOrRange: 'g DM / MJ PAR',
      },
      {
        id: 'k_beer',
        symbolLatex: String.raw`k`,
        nameFa: 'ضریب خاموشی تاج (Extinction Coefficient)',
        intuition: 'نشان می‌دهد برگ‌ها چقدر افقی یا عمودی چیده شده‌اند؛ هرچه k بزرگ‌تر باشد، نور سریع‌تر در لایه‌های بالایی تاج جذب می‌شود.',
        mathRole: 'شیب تضعیف نمایی در قانون بیر–لامبرت.',
        unitOrRange: '0.45 – 0.70 (نیشکر ~0.58)',
      },
      {
        id: 'apar_term',
        symbolLatex: String.raw`1 - e^{-k\,\mathrm{LAI}(t)}`,
        nameFa: 'کسر تابش فعال فتوسنتزی جذب‌شده (fAPAR)',
        intuition: 'وقتی LAI کوچک است رشد تقریباً خطی است؛ اما پس از بسته شدن تاج (LAI > 4) این کسر به یک اشباع شده و برگ جدید مزیت نوری زیادی نمی‌دهد.',
        mathRole: 'عملگر غیرخطی اتصال ساختار تاج به شار کربن.',
        unitOrRange: '[0, 1)',
      },
      {
        id: 'stress_prod',
        symbolLatex: String.raw`f_T \cdot K_s \cdot m_{\text{sal}}`,
        nameFa: 'کاهش‌دهنده‌های فیزیولوژیکی تنش',
        intuition: 'گرما یا سرمای شدید، کم‌آبی خاک (FAO-56) و شوری ماندگار (امیرکبیر) ظرفیت تبدیل نور به کربن را کاهش می‌دهند.',
        mathRole: 'محدودکننده ضرب‌شونده بین صفر و یک.',
        unitOrRange: '[0, 1]',
      },
    ],
  },
  {
    id: 'eq_penman_richards',
    chapterId: 8,
    titleFa: 'تبخیر–تعرق پنمن–مونتیث (FAO-56) و جریان رطوبت خاک ریچاردز',
    titleEn: 'FAO-56 Penman-Monteith ET₀ & 1D Richards Unsaturated Flow PDE',
    sourceCitation: 'Allen et al. (FAO-56, 1998) · Richards (1931)',
    intuitionSummary:
      'پنمن–مونتیث میزان آب طلب‌شده توسط اتمسفر (ET₀) را از روی انرژی خورشیدی و خشکی هوا حساب می‌کند؛ در سمت دیگر، معادله ریچاردز نشان می‌دهد آب در خاک غیراشباع چگونه بین ریشه‌ها توزیع می‌شود—مدل سطلی (Bucket) ساده‌سازی تک‌لایه و بی‌مشتق مکانی همین PDE است.',
    latex: String.raw`ET_0 = \frac{0.408\Delta(R_n - G) + \gamma \frac{900}{T+273} u_2 (e_s - e_a)}{\Delta + \gamma(1 + 0.34 u_2)}, \qquad \frac{\partial \theta}{\partial t} = \frac{\partial}{\partial z}\!\left[K(\theta)\left(\frac{\partial \psi(\theta)}{\partial z} - 1\right)\right] - S_{\text{root}}(z,t)`,
    symbols: [
      {
        id: 'rn_g',
        symbolLatex: String.raw`R_n - G`,
        nameFa: 'انرژی در دسترس سطح (تابش خالص منهای شار خاک)',
        intuition: 'موتور انرژی که آب برگ را بخار می‌کند؛ بخش انرژی‌محور تبخیر–تعرق.',
        mathRole: 'محرک تابشی تبخیر–تعرق مرجع.',
        unitOrRange: 'MJ m⁻² day⁻¹',
      },
      {
        id: 'vpd_u2',
        symbolLatex: String.raw`u_2(e_s - e_a)`,
        nameFa: 'مؤلفه آیرودینامیکی (باد × کمبود فشار بخار VPD)',
        intuition: 'در تابستان سوزان خوزستان، هوا بسیار تشنه (VPD بالا) و بادی است؛ حتی وقتی تابش ثابت است این جمله ET₀ را به‌شدت بالا می‌برد.',
        mathRole: 'محرک انتقال بخار آب توسط تلاطم هوا.',
        unitOrRange: 'm/s · kPa',
      },
      {
        id: 'richards_k',
        symbolLatex: String.raw`K(\theta),\;\psi(\theta)`,
        nameFa: 'هدایت هیدرولیکی غیراشباع و پتانسیل ماتریک خاک',
        intuition: 'توابع به‌شدت غیرخطی (مثلاً van Genuchten) که نشان می‌دهند خاک خشک چقدر سخت‌تر آب را به حرکت درمی‌آورد.',
        mathRole: 'ضرایب غیرخطی نفوذی PDE ریچاردز.',
        unitOrRange: 'm/day, m',
      },
      {
        id: 's_root',
        symbolLatex: String.raw`S_{\text{root}}(z,t)`,
        nameFa: 'نرخ برداشت آب توسط ریشه (Sink)',
        intuition: 'در مزارع نیشکر عمق ۰–۹۰ سانتی‌متر بیشترین جذب را دارد و در حضور شوری فشار اسمزی جذب را کم می‌کند.',
        mathRole: 'جمله چاه پیونددهنده بیلان آب خاک به تعرق تاج.',
        unitOrRange: 'day⁻¹',
      },
    ],
  },

  // Chapter 9: Process Crop & Radiative Models Comparison
  {
    id: 'eq_wofost_prosail',
    chapterId: 9,
    titleFa: 'دینامیک جذب و تنفس نگهداری (WOFOST) در پیوند با انتقال تابش (PROSAIL)',
    titleEn: 'WOFOST Carbon Balance Coupled with PROSAIL Canopy Reflectance',
    sourceCitation: 'van Diepen et al. (1989) · Jacquemoud et al. (2009)',
    intuitionSummary:
      'مدل‌های رشدی مثل WOFOST و LINTUL تولید خالص زیست‌توده را از تفاضل فتوسنتز و تنفس می‌سازند و به اندام‌ها (برگ، ساقه، ریشه) تخصیص می‌دهند؛ سپس مدل‌های انتقال تابش مثل PROSAIL این LAI و کلروفیل تولیدشده را به طیف بازتابندگی ماهواره‌ای تبدیل می‌کنند.',
    latex: String.raw`\frac{dW_{\text{organ}}}{dt} = f_{\text{part}}(\mathrm{DVS})\cdot C_v\big(A_{\text{gross}} - R_m(T)\,W_{\text{live}}\big), \qquad \rho_{\lambda} = \mathrm{SAIL}\!\big(N,\, C_{ab},\, C_w,\, C_m \;\big|\; \mathrm{LAI},\, \theta_s, \theta_v, \Delta\phi\big)`,
    symbols: [
      {
        id: 'dvs',
        symbolLatex: String.raw`\mathrm{DVS}`,
        nameFa: 'مرحله تکامل فنولوژیکی (Development Stage)',
        intuition: 'ساعت بیولوژیکی محصول بر حسب زمان حرارتی؛ تعیین می‌کند قند ساخته‌شده به برگ برود یا به ساقه قندی نیشکر.',
        mathRole: 'متغیر کنترل‌کننده ضرایب تخصیص f_part.',
        unitOrRange: '[0, 2+]',
      },
      {
        id: 'rm_resp',
        symbolLatex: String.raw`R_m(T)\,W_{\text{live}}`,
        nameFa: 'تنفس نگهداری وابسته به دما',
        intuition: 'هرچه گیاه بزرگ‌تر و هوای شب‌های خوزستان گرم‌تر باشد، گیاه انرژی بیشتری را صرف زنده نگه داشتن بافت‌های فعلی می‌کند (Q₁₀ ~ 2).',
        mathRole: 'جمله اتلاف متابولیکی باقیمانده پیش از رشد خالص.',
        unitOrRange: 'kg CH₂O ha⁻¹ day⁻¹',
      },
      {
        id: 'prosail_leaf',
        symbolLatex: String.raw`N, C_{ab}, C_w, C_m`,
        nameFa: 'پارامترهای برگی PROSPECT',
        intuition: 'ساختار سلولی برگ (N)، غلظت کلروفیل (Cab)، آب برگ (Cw) و ماده خشک (Cm) که رنگ سبز، لبه قرمز و جذب آب SWIR را تعیین می‌کنند.',
        mathRole: 'ورودی مدل بازتاب-عبور در مقیاس تک‌برگ.',
        unitOrRange: 'μg/cm², g/cm²',
      },
      {
        id: 'angles_brdf',
        symbolLatex: String.raw`\theta_s, \theta_v, \Delta\phi`,
        nameFa: 'هندسه خورشید و زاویه دید حسگر',
        intuition: 'یک مزرعه نیشکر وقتی با زاویه مایل دیده شود یا خورشید پشت سر باشد، روشن‌تر یا تیره‌تر از دید عمودی به‌نظر می‌رسد (اثر BRDF).',
        mathRole: 'ورودی هندسی لایه تاج SAIL.',
        unitOrRange: 'درجه (deg)',
      },
    ],
  },

  // Chapter 10: Observation Operator & Inversion
  {
    id: 'eq_obs_srf',
    chapterId: 10,
    titleFa: 'عملگر مشاهده ماهواره‌ای، تابع پاسخ طیفی (SRF) و وارون‌سازی RTM',
    titleEn: 'Forward Observation Operator with Spectral Response & BRDF Normalization',
    sourceCitation: 'Verrelst et al. (2019) · Zérah et al. (PROSAIL-VAE, 2024)',
    intuitionSummary:
      'ماهواره مستقیم LAI یا رطوبت خاک را نمی‌خواند! ما تنها طیف پیوسته تاج را پس از عبور از هندسه دید، انتگرال‌گیری روی فیلتر باندهای حسگر (SRF) و افزودن خطای جوّ می‌بینیم. وارون‌سازی، حل معکوس همین نگاشت چند-به-یک (Ill-posed) با کمک پیشین‌ها و ترکیب‌های طیفی است.',
    latex: String.raw`y_{b, t} = \frac{\int_{\lambda_1}^{\lambda_2} S_b(\lambda)\, \rho\!\big(\mathbf{z}_t,\, \Omega_t,\, \lambda\big)\, d\lambda}{\int_{\lambda_1}^{\lambda_2} S_b(\lambda)\, d\lambda} + \delta_{\text{atm}, b, t} + \epsilon_{b, t}, \qquad \hat{\mathbf{z}}_t = \arg\min_{\mathbf{z}} \|\mathbf{y}_t - \mathcal{H}(\mathbf{z}, \Omega_t)\|_2^2 + \mathcal{R}(\mathbf{z})`,
    symbols: [
      {
        id: 'srf_b',
        symbolLatex: String.raw`S_b(\lambda)`,
        nameFa: 'تابع پاسخ طیفی باند حسگر (SRF)',
        intuition: 'وزن‌دهی طیف پیوسته روی پهنای باند مثلاً B8A سنتینل-۲ یا NIR لندست-۸؛ دلیل اختلاف جزئی شاخص‌ها بین L30 و S30 در HLS.',
        mathRole: 'کرنل فیلتر خطی از طول‌موج به باند گسسته.',
        unitOrRange: '[0, 1] روی λ',
      },
      {
        id: 'omega_t',
        symbolLatex: String.raw`\Omega_t = (\theta_s, \theta_v, \Delta\phi)_t`,
        nameFa: 'هندسه دید–خورشید (BRDF)',
        intuition: 'اگر از روی ردیف‌های جویچه‌ای نیشکر با زاویه دید متفاوت گذر ثبت شود، روشنایی تغییر می‌کند بدون آنکه رشد واقعی عوض شده باشد.',
        mathRole: 'پارامتر هندسی شرطی در عملگر مشاهده H.',
        unitOrRange: 'بردار زاویه‌ها',
      },
      {
        id: 'h_op',
        symbolLatex: String.raw`\mathcal{H}(\mathbf{z}, \Omega_t)`,
        nameFa: 'عملگر مشاهده مستقیم (Forward Operator)',
        intuition: 'مدلی مثل PROSAIL یا یک نگاشت مشتق‌پذیر که حالت پنهان محصول را به پیکسل قابل مشاهده ماهواره ترجمه می‌کند.',
        mathRole: 'تابع پیوند فضای حالت به فضای مشاهده.',
        unitOrRange: 'ℝ^d_state → ℝ^B',
      },
      {
        id: 'reg_inv',
        symbolLatex: String.raw`\mathcal{R}(\mathbf{z})`,
        nameFa: 'منظم‌ساز برای رفع بدحالی (Regularization)',
        intuition: 'ترکیب چندگانه LAI و کلروفیل می‌تواند طیف یکسانی بسازد؛ R از پاسخ‌های غیرفیزیکی جلوگیری می‌کند.',
        mathRole: 'قید پیشین / همواری زمانی در وارون‌سازی.',
        unitOrRange: 'ℝ ≥ 0',
      },
    ],
  },

  // Chapter 11: Multi-Sensor (SAR WCM + Thermal SEB)
  {
    id: 'eq_wcm_seb',
    chapterId: 11,
    titleFa: 'مدل آب‌ابر رادار Sentinel-1 (WCM) و بیلان انرژی سطح حرارتی (LST)',
    titleEn: 'Attema-Ulaby Water Cloud Model & Surface Energy Balance',
    sourceCitation: 'Attema & Ulaby (1978) · Bastiaanssen et al. (SEBAL, 1998)',
    intuitionSummary:
      'امواج مایکروویو Sentinel-1 از ابر و گردوغبار خوزستان عبور می‌کنند و هم‌زمان به آب تاج (مجموع حجم پوشش) و رطوبت دی‌الکتریک خاک حساس‌اند. از طرف دیگر، باند حرارتی دمای تاج را می‌بیند که مستقیماً تعادل انرژی تابشی با خنک‌کنندگی تبخیر (LE) را گزارش می‌دهد.',
    latex: String.raw`\sigma^0_{\text{total}}(\theta) = \underbrace{\tau^2(\theta)\,\sigma^0_{\text{soil}}(m_v)}_{\text{عبور تا خاک مرطوب}} + \underbrace{A\,\mathrm{VWC}\cos\theta\big(1 - \tau^2(\theta)\big)}_{\text{پراکنش حجمی تاج گیاه}}, \quad \tau^2(\theta) = \exp\!\left(\frac{-2 B\,\mathrm{VWC}}{\cos\theta}\right), \quad R_n - G = H + \lambda ET`,
    symbols: [
      {
        id: 'tau2',
        symbolLatex: String.raw`\tau^2(\theta)`,
        nameFa: 'ضریب عبور دوجانبه پوشش گیاهی (Two-way Attenuation)',
        intuition: 'موج رادار یک‌بار به سمت پایین از تاج می‌گذرد و پس از برخورد به خاک دوباره بالا برمی‌گردد؛ هرچه نیشکر متراکم‌تر باشد کمتر به خاک می‌رسد.',
        mathRole: 'فاکتور تضعیف نمایی وابسته به VWC و زاویه تابش θ.',
        unitOrRange: '(0, 1]',
      },
      {
        id: 'vwc_sar',
        symbolLatex: String.raw`\mathrm{VWC}`,
        nameFa: 'محتوای آب پوشش گیاهی (Vegetation Water Content)',
        intuition: 'نیشکر پرآب و انبوه، پراکنش حجمی بالایی در قطبش VH و VV می‌سازد و با قطع/برداشت ناگهان سقوط می‌کند.',
        mathRole: 'متغیر واسط پیوند LAI/زیست‌توده به سیگنال رادار.',
        unitOrRange: 'kg / m²',
      },
      {
        id: 'eb_lh',
        symbolLatex: String.raw`H + \lambda ET`,
        nameFa: 'شار گرمای محسوس (H) + گرمای نهان تبخیر (λET)',
        intuition: 'وقتی گیاه آب کافی دارد انرژی آفتاب صرف تعرق (λET) می‌شود و برگ خنک می‌ماند؛ با بسته‌شدن روزنه‌ها انرژی به گرمای محسوس (H) و داغ‌شدن LST تبدیل می‌شود.',
        mathRole: 'پارتیشن‌بندی انرژی سطحی مبنای SEBAL/SEBS و CWSI.',
        unitOrRange: 'W / m²',
      },
    ],
  },

  // Chapter 12: Differential Equation Solvers & Adjoint
  {
    id: 'eq_stiff_adjoint',
    chapterId: 12,
    titleFa: 'شرط پایداری گام زمانی (سختی عددی) و روش حساسیت الحاقی (Adjoint)',
    titleEn: 'Explicit Stability Limit & Continuous Adjoint Backpropagation',
    sourceCitation: 'Hairer & Wanner (1996) · Chen et al. (NeurIPS 2018)',
    intuitionSummary:
      'اگر سیستم یک فرایند خیلی سریع (مثل خشک‌شدن سطح خاک در چند ساعت) و یک فرایند کند (رشد فصل نیشکر) داشته باشد، معادله «سخت» (Stiff) است: حل‌گرهای صریح مثل Euler/RK4 با گام بزرگ منفجر می‌شوند! همچنین روش الحاقی به‌جای ذخیره کل گام‌ها در حافظه (BPTT)، یک ODE معکوس در زمان حل می‌کند تا حافظه O(1) بماند.',
    latex: String.raw`|1 + h\,\lambda_{\max}| \le 1 \;\;(\text{Euler}), \qquad \frac{d\mathbf{a}(t)}{dt} = -\mathbf{a}(t)^\top \frac{\partial f(\mathbf{z}_t, t; \theta)}{\partial \mathbf{z}_t}, \qquad \frac{d\mathcal{L}}{d\theta} = -\int_{t_1}^{t_0} \mathbf{a}(t)^\top \frac{\partial f}{\partial \theta}\,dt`,
    symbols: [
      {
        id: 'h_lam',
        symbolLatex: String.raw`|1 + h\,\lambda_{\max}| \le 1`,
        nameFa: 'شرط پایداری حل‌گر صریح اویلر',
        intuition: 'بزرگ‌ترین مقیاس زمانی سریع سیستم (λ_max) گام h را به سمت صفر هل می‌دهد؛ وگرنه حل نوسان کرده و NaN می‌شود.',
        mathRole: 'ناحیه پایداری مطلق در صفحه مختلط.',
        unitOrRange: 'h·|λ| ≤ 2 (اویلر)، بدون کران (ضمنی)',
      },
      {
        id: 'adjoint_a',
        symbolLatex: String.raw`\mathbf{a}(t) = \frac{\partial \mathcal{L}}{\partial \mathbf{z}(t)}`,
        nameFa: 'حالت الحاقی (حساسیت زیان نسبت به حالت)',
        intuition: 'به ما می‌گوید تغییر کوچک در LAI یا رطوبت خاک در روز ۳۰ چقدر روی خطای روز ۲۰۰ اثر می‌گذارد.',
        mathRole: 'متغیر هم‌حالت در معادله دیفرانسیل روبه‌عقب از t₁ به t₀.',
        unitOrRange: 'بردار هم‌بعد با حالت z(t)',
      },
      {
        id: 'grad_theta',
        symbolLatex: String.raw`\int_{t_1}^{t_0} \mathbf{a}(t)^\top \frac{\partial f}{\partial \theta}\,dt`,
        nameFa: 'انتگرال گرادیان پارامترها با حافظه ثابت',
        intuition: 'به‌جای نگه‌داشتن ۲۰۰ نقشه گرادیان در RAM یا VRAM، گرادیان‌ها روی مسیر برگشت جمع می‌شوند.',
        mathRole: 'قاعده زنجیره‌ای پیوسته-زمان در Neural ODE و مدل‌های محصول.',
        unitOrRange: 'بردار گرادیان ∂L/∂θ',
      },
    ],
  },

  // Chapter 13: Continuous-Time Neural Models
  {
    id: 'eq_latent_ode',
    chapterId: 13,
    titleFa: 'شبکه دیفرانسیل عصبی پنهان (Latent Neural ODE) و فضای حالت پیوسته',
    titleEn: 'Continuous-Time Latent Neural ODE & State-Space Dynamics',
    sourceCitation: 'Chen et al. (2018) · Rubanova et al. (2019)',
    intuitionSummary:
      'به‌جای آنکه از روزهای ابری تصویر جعلی بسازیم، یک بردار حالت پنهان z(t) تعریف می‌کنیم که بین دو گذر نامنظم ماهواره با یک ODE پیوسته تکامل می‌یابد و در لحظه هر تصویر واقعی به‌روزرسانی می‌شود.',
    latex: String.raw`\mathbf{z}(t_k^-) = \mathbf{z}(t_{k-1}^+) + \int_{t_{k-1}}^{t_k} f_\theta\!\big(\mathbf{z}(t),\, \mathbf{u}_{\text{ERA5}}(t),\, t\big)\,dt, \qquad \mathbf{z}(t_k^+) = \mathrm{Update}_\psi\!\big(\mathbf{z}(t_k^-),\, \mathbf{y}_{t_k},\, \mathbf{m}_{t_k}\big)`,
    symbols: [
      {
        id: 'u_era5',
        symbolLatex: String.raw`\mathbf{u}_{\text{ERA5}}(t)`,
        nameFa: 'نیروی برون‌زای هواشناسی (دما، تابش، بارش)',
        intuition: 'حتی وقتی آسمان ۲۰ روز ابری است، ODE پنهان با خواندن هوای روزانه مسیر رشد یا تنش گرمایی را می‌داند.',
        mathRole: 'ورودی کنترل زمان‌متغیر داخل میدان برداری f_θ.',
        unitOrRange: 'بردار روزانه اقلیم',
      },
      {
        id: 'f_theta_node',
        symbolLatex: String.raw`f_\theta(\mathbf{z}, \mathbf{u}, t)`,
        nameFa: 'میدان برداری دینامیک (فیزیکی یا هیبرید)',
        intuition: 'می‌تواند ترکیبی از معادلات صریح رشد + یک پسماند عصبی کوچک باشد (مثل PISSM یا NeuralCrop).',
        mathRole: 'سمت راست ODE پیوسته-زمان.',
        unitOrRange: 'نرخ تغییر حالت dz/dt',
      },
      {
        id: 'update_mask',
        symbolLatex: String.raw`\mathrm{Update}_\psi(\dots,\, \mathbf{m}_{t_k})`,
        nameFa: 'گام فیلترینگ با ماسک باندهای موجود',
        intuition: 'فقط روزهایی که تصویر معتبر L30، S30 یا رادار S1 داریم، حالت را اصلاح می‌کند؛ با ماسک m_t اگر فقط رادار باشد فقط همان به‌روزرسانی را انجام می‌دهد.',
        mathRole: 'عملگر پرش مشاهده‌ای (مانند ODE-RNN یا GRU-Bayes).',
        unitOrRange: 'm_t ∈ {0, 1}^B',
      },
    ],
  },

  // Chapter 14: Data Assimilation & Amortized Inference
  {
    id: 'eq_enkf_wc4dvar',
    chapterId: 14,
    titleFa: 'فیلتر کالمن اسمبل (EnKF)، جذب ۴بعدی با قید ضعیف (WC-4DVar) و استنتاج حاشیه‌ای',
    titleEn: 'EnKF Update, Weak-Constraint 4D-Var & Amortized Inference',
    sourceCitation: 'Evensen (2003) · Fisher et al. (2005) · Amos (2023)',
    intuitionSummary:
      'در جذب داده، مدل فیزیکی کامل نیست (دارای خطای مدل η) و ماهواره هم نویز دارد (R). EnKF با یک دسته ذره خطای پیش‌بینی را برآورد می‌کند؛ 4D-Var کل مسیر را یک‌جا برازش می‌دهد؛ و «استنتاج حاشیه‌ای» یک انکودر عصبی آموزش می‌دهد تا به‌جای بهینه‌سازی کند هر مزرعه، پارامتر و مسیر بهینه را در یک Forward Pass پیش‌بینی کند!',
    latex: String.raw`\mathbf{K}_k = \mathbf{P}_k^f \mathbf{H}_k^\top \left(\mathbf{H}_k \mathbf{P}_k^f \mathbf{H}_k^\top + \mathbf{R}_k\right)^{-1}, \qquad \mathcal{J}_{\text{WC-4DVar}}(\mathbf{z}_{0:T}) = \|\mathbf{z}_0 - \mathbf{z}_b\|_{\mathbf{B}^{-1}}^2 + \sum_{t=1}^{T}\|\mathbf{z}_t - \mathcal{M}(\mathbf{z}_{t-1})\|_{\mathbf{Q}^{-1}}^2 + \sum_{k\in\mathcal{O}}\|\mathbf{y}_k - \mathcal{H}(\mathbf{z}_k)\|_{\mathbf{R}^{-1}}^2`,
    symbols: [
      {
        id: 'kalman_gain',
        symbolLatex: String.raw`\mathbf{K}_k`,
        nameFa: 'بهره کالمن (Kalman Gain)',
        intuition: 'ترازو بین اعتماد به مدل رشد و اعتماد به تصویر ماهواره: اگر R_k (نویز ابر) بزرگ شود، بهره کم شده و تصویر نادیده گرفته می‌شود.',
        mathRole: 'ماتریس ترکیب بهینه پسماند مشاهده و کوواریانس پیش‌بینی P^f.',
        unitOrRange: 'ماتریس بی‌بعد / تبدیل‌واحد',
      },
      {
        id: 'wc_q',
        symbolLatex: String.raw`\|\mathbf{z}_t - \mathcal{M}(\mathbf{z}_{t-1})\|_{\mathbf{Q}^{-1}}^2`,
        nameFa: 'جمله قید ضعیف مدل (Model Error Term)',
        intuition: 'تفاوت حیاتی با 4D-Var سخت: می‌پذیریم مدل نیشکر ما آبیاری یا آفاتی را ندیده؛ پس اجازه می‌دهیم حالت از معادله منحرف شود به هزینه واریانس Q.',
        mathRole: 'آزادی هدایت‌شده دینامیک در برابر عدم‌کامل‌بودن معادلات.',
        unitOrRange: 'ℝ ≥ 0',
      },
      {
        id: 'amortized_note',
        symbolLatex: String.raw`\hat{\phi}_i = q_\psi(\mathbf{y}_{i, 1:K}) \approx \arg\min_{\phi_i} \mathcal{J}_i`,
        nameFa: 'ایده استنتاج حاشیه‌ای (Amortized Inference)',
        intuition: 'به‌جای ۵۰۰ بار بهینه‌سازی جداگانه برای ۵۰۰ مزرعه امیرکبیر روی CPU، شبکه استنتاج یک‌بار یاد می‌گیرد از روی سری زمانی، توزیع پارامتر/حالت را در چند میلی‌ثانیه بگوید.',
        mathRole: 'جایگزینی حلقه بهینه‌سازی داخلی با پیش‌بینی سریع شبکه انکودر.',
        unitOrRange: 'توزیع پسین (μ_φ, σ_φ)',
      },
    ],
  },

  // Chapter 15: Event & Jump Modeling
  {
    id: 'eq_jump_bocpd',
    chapterId: 15,
    titleFa: 'فرآیند پرشی پیوسته-زمان و کشف نقطه تغییر بیزی (BOCPD) بدون تقویم ثابت',
    titleEn: 'Jump-Diffusion Crop Dynamics & Bayesian Online Changepoint Detection',
    sourceCitation: 'Adams & MacKay (2007) · Jia & Benson (Neural Jump SDE, 2019)',
    intuitionSummary:
      'در دنیای واقعی، تاریخ برداشت نیشکر یا آبیاری سیلابی روی تقویم ثابت نیست! این معادله دینامیک نرم رشد را با یک متغیر پرش گسسته ترکیب می‌کند و BOCPD با پایش احتمال طول دوره جاری (r_t)، لحظه شکست ساختار (مثل درو یا سیلاب) را به‌صورت خودکار و آنلاین کشف می‌کند.',
    latex: String.raw`d\mathbf{z}_t = f_\theta(\mathbf{z}_t, t)\,dt + \mathbf{g}_t\,dN_t, \qquad P(r_t = 0 \mid \mathbf{y}_{1:t}) \propto \sum_{r_{t-1}} P(r_{t-1}, \mathbf{y}_{1:t-1})\, H(r_{t-1})\, p(\mathbf{y}_t \mid r_{t-1}, \mathbf{y}^{(r)})`,
    symbols: [
      {
        id: 'jump_dn',
        symbolLatex: String.raw`\mathbf{g}_t\, dN_t`,
        nameFa: 'جهش آنی حالت در لحظه رویداد (Jump Term)',
        intuition: 'در روز برداشت نیشکر، LAI یک‌شبه از ۵ به ۰٫۴ سقوط می‌کند؛ یا در آبیاری، رطوبت خاک در چند ساعت جهش می‌کند. بدون dN_t مدل ODE صلب از این لبه می‌لغزد.',
        mathRole: 'پالس ناپیوسته با نرخ وقوع متغیر (Hawkes / Poisson یا دروازه‌ای).',
        unitOrRange: 'اندازه جهش g_t',
      },
      {
        id: 'run_length',
        symbolLatex: String.raw`r_t = 0`,
        nameFa: 'ریست شدن طول دوره جاری (Changepoint Detected)',
        intuition: 'وقتی r_t ناگهان به صفر برمی‌گردد یعنی رژیم رشد عوض شده (مثلاً برداشت یا آتش‌سوزی بقایا یا آغاز رطوبت سیلابی).',
        mathRole: 'توزیع پسین روی تعداد گام‌های پس از آخرین تغییر ساختار.',
        unitOrRange: 'احتمال ∈ [0, 1]',
      },
      {
        id: 'hazard_h',
        symbolLatex: String.raw`H(r_{t-1})`,
        nameFa: 'تابع خطر تغییر رژیم (Hazard Rate)',
        intuition: 'احتمال پیشین اینکه در گام بعدی رویدادی رخ دهد (در تابستان احتمال آبیاری بیشتر است و در پاییز/زمستان احتمال برداشت).',
        mathRole: 'پیشین انتقال بین ادامه رژیم قبلی یا پرش به رژیم جدید.',
        unitOrRange: '(0, 1)',
      },
    ],
  },

  // Chapter 16: Physics-Based Cloud & Contamination Likelihood
  {
    id: 'eq_robust_cloud',
    chapterId: 16,
    titleFa: 'مدل فیزیکی ابر، سایه و گردوغبار با درست‌نمای مقاوم Student-t و بایاس یادگرفتنی',
    titleEn: 'Latent Contamination Variable, Learnable Bias & Heavy-Tailed Student-t Likelihood',
    sourceCitation: 'Mahdikalantari555/PINN Research/14 · Gelman Robust Likelihood',
    intuitionSummary:
      'حذف سخت تصویر به‌دلیل ماسک ابر ناقص، کلی داده خوب را دور می‌ریزد یا تکه‌های مه‌آلود باقی می‌مانند. در این چارچوب، آلودگی یک متغیر پنهان c_t است که بایاس منفی روی NDVI/LAI و بایاس سرد روی دمای سطح می‌سازد و درست‌نمای دم‌سنگین Student-t جلوی منحرف شدن مدل توسط ابر را می‌گیرد.',
    latex: String.raw`\mathbf{y}_t = \mathcal{H}(\mathbf{z}_t) + \underbrace{c_t\,\mathbf{b}_{\text{contam}}(\Omega_t)}_{\text{بایاس فیزیکی یادگرفتنی}} + \boldsymbol{\epsilon}_t, \qquad -\log p(\mathbf{y}_t \mid \mathbf{z}_t, c_t) \propto \frac{\nu + 1}{2}\log\!\left(1 + \frac{\|\mathbf{y}_t - \hat{\mathbf{y}}_t\|_2^2}{\nu\,\sigma_t^2(c_t)}\right)`,
    symbols: [
      {
        id: 'c_latent',
        symbolLatex: String.raw`c_t \in [0, 1]`,
        nameFa: 'شدت آلودگی ابر / سایه / گردوغبار پنهان',
        intuition: 'به‌جای باینری ۰ و ۱، نشان می‌دهد چقدر ریزگرد خوزستان یا حاشیه ابر نازک روی پیکسل افتاده است.',
        mathRole: 'متغیر پنهان پیوسته استنتاج‌شده از باند آبی، سیرِس، دما و ناسازگاری با رادار S1.',
        unitOrRange: '[0, 1]',
      },
      {
        id: 'b_contam',
        symbolLatex: String.raw`\mathbf{b}_{\text{contam}}`,
        nameFa: 'بردار بایاس فیزیکی آلودگی',
        intuition: 'ابر/ریزگرد معمولاً باند آبی و قرمز را بالا برده، NDVI را پایین می‌کشد و دمای سطح را سرد نشان می‌دهد—یک جهت مشخص و قابل یادگیری.',
        mathRole: 'بردار انحراف سیستماتیک در فضای مشاهده.',
        unitOrRange: 'ℝ^B',
      },
      {
        id: 'nu_dof',
        symbolLatex: String.raw`\nu \;\;(\text{Student-}t)`,
        nameFa: 'درجه آزادی درست‌نمای دم‌سنگین',
        intuition: 'در MSE گوسی، یک پیکسل ابرِ شدید کل گرادیان مدل را خراب می‌کند؛ اما با ν کوچک (مثلاً 3 تا 5) وزن پرت‌ها به‌صورت خودکار مهار می‌شود.',
        mathRole: 'کنترل‌کننده سنگینی دم توزیع؛ ν → ∞ همان گوسی است.',
        unitOrRange: 'ν ∈ [2, 10]',
      },
    ],
  },

  // Chapter 17: Self-Supervised Learning for SITS (Presto & Galileo)
  {
    id: 'eq_ssl_sits',
    chapterId: 17,
    titleFa: 'تابع هدف خودنظارتی بین‌حسگری و شرطی به هواشناسی (الگوی Presto و Galileo)',
    titleEn: 'Cross-Sensor & Weather-Conditioned Masked Reconstruction (SITS SSL)',
    sourceCitation: 'Tseng et al. (Presto, 2023) · Allen et al. (Galileo, 2024)',
    intuitionSummary:
      'چگونه بدون حتی یک برچسب مزرعه، شبکه‌ای بسازیم که زیست‌فیزیک مزارع را بفهمد؟ بخشی از زمان‌ها یا کل یک حسگر (مثلاً Sentinel-2) را ماسک می‌کنیم و از مدل می‌خواهیم با دیدن رادار Sentinel-1 و هواشناسی ERA5 آن را بازسازی کند—درست شبیه Presto و Galileo.',
    latex: String.raw`\mathcal{L}_{\text{SSL}}(\theta, \phi) = \mathbb{E}_{\mathcal{M}}\!\left[\sum_{(s, t)\in\mathcal{M}_{\text{masked}}} \left\| D_\phi\!\Big(E_\theta\big(\mathbf{X}_{\text{vis}},\, \mathbf{t}_{\text{vis}},\, \mathbf{u}_{\text{ERA5}}\big),\, s, t \Big) - \mathbf{X}_{s, t} \right\|_2^2\right] + \lambda_{\text{align}}\,\mathcal{L}_{\text{cross-view}}`,
    symbols: [
      {
        id: 'm_masked',
        symbolLatex: String.raw`\mathcal{M}_{\text{masked}}`,
        nameFa: 'ماسک‌های ساختاریافته (باندی، زمانی و بین‌حسگری)',
        intuition: 'اگر فقط ۵٪ رندوم ماسک شود، مدل با میان‌یابی ساده تقلب می‌کند؛ باید یک ماه کامل از اپتیک یا کل کانال S2 را ماسک کرد تا سراغ فیزیک رادار و هواشناسی برود.',
        mathRole: 'مجموعه جفت‌های (حسگر s، زمان t) حذف‌شده در ورودی انکودر.',
        unitOrRange: '۳۰٪ تا ۷۵٪ توکن‌ها',
      },
      {
        id: 'enc_vis',
        symbolLatex: String.raw`E_\theta(\mathbf{X}_{\text{vis}}, \mathbf{t}_{\text{vis}}, \mathbf{u}_{\text{ERA5}})`,
        nameFa: 'انکودر فقط روی توکن‌های معتبر + اقلیم',
        intuition: 'در Presto کل باندهای مختلف (S1، S2، ERA5، ارتفاع) گروه‌بندی کانال و توکنایز می‌شوند؛ توکن‌های ماسک‌شده وارد انکودر نمی‌شوند.',
        mathRole: 'استخراج بازنمایی مشترک مقاوم به نبود حسگر.',
        unitOrRange: 'ℝ^{L×d}',
      },
      {
        id: 'align_cv',
        symbolLatex: String.raw`\mathcal{L}_{\text{cross-view}}`,
        nameFa: 'هم‌ترازی دو نمای مختلف مکانی/زمانی (ایده Galileo)',
        intuition: 'در Galileo علاوه بر بازسازی پیکسلی (MAE)، هم‌ترازی نمای محلی و متنی-سراسری باعث می‌شود مدل هم برای طبقه‌بندی محصول و هم متغیرهای پیوسته مثل LAI قوی باشد.',
        mathRole: 'زیان هم‌ترازی Self-Distillation / Contrastive بین برش‌های دید.',
        unitOrRange: 'ℝ ≥ 0',
      },
    ],
  },

  // Chapter 18: Irregular Time-Series Encoders (GRU-D, mTAN, L-TAE)
  {
    id: 'eq_grud_mtan',
    chapterId: 18,
    titleFa: 'انکودرهای سری زمانی نامنظم: واپاشی GRU-D و توجه پیوسته mTAN / L-TAE',
    titleEn: 'GRU-D Exponential Decay & Multi-Time Attention (mTAN)',
    sourceCitation: 'Che et al. (GRU-D, 2018) · Shukla & Marlin (mTAN, 2021) · Garnot (L-TAE, 2020)',
    intuitionSummary:
      'در سری‌های ماهواره‌ای، یک تصویر متعلق به ۵۰ روز پیش نباید به اندازه تصویر دیروز وزن داشته باشد. GRU-D حافظه پنهان را بر اساس Δt به سمت صفر یا میانگین می‌کاهد، و mTAN/L-TAE هر تاریخ واقعی را با کدگذاری سینوسی زمان (DOY) به‌صورت یک توکن وزن‌دهی می‌کند.',
    latex: String.raw`\gamma_{h, t} = \exp\!\left(-\max(0,\, \mathbf{W}_\gamma \Delta t_k + \mathbf{b}_\gamma)\right), \quad \tilde{\mathbf{h}}_{t_{k-1}} = \gamma_{h,t} \odot \mathbf{h}_{t_{k-1}}, \qquad \mathrm{Attn}(t_q, \mathbf{t}_{\text{obs}}) = \mathrm{softmax}\!\left(\frac{\phi(t_q)\mathbf{W}_Q(\phi(\mathbf{t}_{\text{obs}})\mathbf{W}_K)^\top}{\sqrt{d_k}}\right)\mathbf{V}`,
    symbols: [
      {
        id: 'gamma_decay',
        symbolLatex: String.raw`\gamma_{h, t} \in (0, 1]`,
        nameFa: 'عامل واپاشی یادگرفتنی GRU-D',
        intuition: 'دقیقاً مشابه فرآیند OU: اگر Δt بزرگ باشد، اطلاعات قدیمی کمرنگ شده و مدل به پیشین بازمی‌گردد.',
        mathRole: 'تضعیف نمایی یادگرفتنی روی حالت پنهان h و ورودی گمشده x.',
        unitOrRange: '(0, 1]',
      },
      {
        id: 'phi_time',
        symbolLatex: String.raw`\phi(t) = \big[\cos(\omega_j t),\, \sin(\omega_j t)\big]_{j=1}^{J}`,
        nameFa: 'کدگذاری پیوسته زمان (Time2Vec / Sinusoidal DOY)',
        intuition: 'به‌جای آنکه به شبکه بگوییم «گام اول و دوم»، تقویم واقعی روز سال را به موج‌های فرکانس‌پایه تبدیل می‌کنیم تا فاصله بین گذرها دقیق بفهمد.',
        mathRole: 'نگاشت پیوسته اسکالر زمان به بردار d_k بعدی برای کلید و پرس‌وجو.',
        unitOrRange: 'ℝ^{d_k}',
      },
    ],
  },

  // Chapter 19: Uncertainty, Conformal & False-Alarm Control
  {
    id: 'eq_conformal_fdr',
    chapterId: 19,
    titleFa: 'عدم‌قطعیت کانفورمال بدون فرض توزیع و کنترل هشدار کاذب ترتیبی',
    titleEn: 'Distribution-Free Conformal Prediction Intervals & Sequential False-Alarm Control',
    sourceCitation: 'Angelopoulos & Bates (2021) · Benjamini & Yekutieli / Alpha-Investing',
    intuitionSummary:
      'اگر مدل می‌گوید با ۹۵٪ اطمینان تنش وجود دارد، در عمل ممکن است فقط ۷۰٪ درست بگوید (عدم کالیبراسیون). روش کانفورمال با محاسبه چندک واقعی خطاها روی داده کالیبراسیون، بازه‌ای می‌دهد که تضمینی پوشش (1−α) را برآورده کند؛ و در پایش روزانه از هشدارهای کاذب انباشته جلوگیری می‌کند.',
    latex: String.raw`\hat{C}_{\alpha}(x) = \left[\hat{\mu}(x) - q_{1-\alpha}\,\hat{\sigma}(x),\; \hat{\mu}(x) + q_{1-\alpha}\,\hat{\sigma}(x)\right], \qquad q_{1-\alpha} = \mathrm{Quantile}_{\frac{\lceil (n+1)(1-\alpha)\rceil}{n}}\!\left(\left\{\frac{|y_i - \hat{\mu}(x_i)|}{\hat{\sigma}(x_i)}\right\}_{i=1}^n\right)`,
    symbols: [
      {
        id: 'q_conf',
        symbolLatex: String.raw`q_{1-\alpha}`,
        nameFa: 'ضریب مقیاس کانفورمال (Conformal Quantile)',
        intuition: 'اگر برآورد واریانس خام شبکه خیلی خوش‌بینانه باشد، q بزرگ‌تر از ۲ شده و باند اطمینان را به‌اندازه واقعی می‌گستراند.',
        mathRole: 'چندک اصلاح‌شده نمونه محدود روی امتیازات ناهم‌خوانی (Nonconformity Scores).',
        unitOrRange: 'ضریب > 0',
      },
      {
        id: 'sigma_ens',
        symbolLatex: String.raw`\hat{\sigma}(x)`,
        nameFa: 'عدم‌قطعیت کل (معرفتی اسمبل + ذاتی)',
        intuition: 'در مزارع ابری یا راتون جدید که مدل ندیده، σ بزرگ‌تر است پس باند اطمینان به‌طور تطبیقی پهن‌تر می‌شود (Adaptive Intervals).',
        mathRole: 'نرمال‌ساز محلی ناهمسان‌واریانسی در امتیاز کانفورمال.',
        unitOrRange: '> 0',
      },
      {
        id: 'coverage_alpha',
        symbolLatex: String.raw`1 - \alpha`,
        nameFa: 'پوشش تضمینی جمعیت (Target PICP)',
        intuition: 'حتی بدون فرض نرمال بودن خطاها، با شرط تعویض‌پذیری، حقیقت واقعی با احتمال دست‌کم 1−α درون بازه قرار می‌گیرد.',
        mathRole: 'سطح اطمینان هدف مثلاً 0.90 یا 0.95.',
        unitOrRange: '(0, 1)',
      },
    ],
  },

  // Chapter 20: Label-Free Validation (Synthetic Twin)
  {
    id: 'eq_synth_twin',
    chapterId: 20,
    titleFa: 'ارزیابی بدون برچسب با دوقلوی مصنوعی و آزمون ضد دوری (Anti-Circularity)',
    titleEn: 'Orthogonal Proxy Validation & Label-Free Recovery Fidelity',
    sourceCitation: 'Mahdikalantari555/PINN Research/14 · Beven Equifinality Framework',
    intuitionSummary:
      'وقتی برچسب شوری یا تنش آبی مزرعه نداریم، خطر بزرگ «تأیید دوری» است (سنجش مدل با فرضی که خودش تولید کرده!). راه علمی دو چیز است: ساخت دوقلوی مصنوعی با مولد متفاوت و حقیقت معلوم، و روی داده واقعی تکیه به شاخص‌های مستقلِ به‌کارنرفته در آموزش (مثل TIR در حالی که مدل با اپتیک آموزش دیده).',
    latex: String.raw`\mathcal{L}_{\text{train}} \perp \mathcal{P}_{\text{eval}} \;\;(\text{استقلال کامل}), \qquad \mathrm{NMI}\!\big(s^{\text{true}}_{\text{twin}},\, \hat{s}_{\text{model}}\big) \gg \mathrm{Baseline}, \quad \mathrm{AUPRC}_{\text{leak-test}} \approx \text{chance}`,
    symbols: [
      {
        id: 'ortho_proxy',
        symbolLatex: String.raw`\mathcal{L}_{\text{train}} \perp \mathcal{P}_{\text{eval}}`,
        nameFa: 'اصل عدم‌استفاده در آموزش (Zero-Leak Proxy)',
        intuition: 'اگر مدل فقط با SAVI و NDMI آموزش دیده، نباید صحت آن را با SAVI بسنجید؛ باید بروید سراغ CWSI حرارتی لندست یا رطوبت سطحی مستقل!',
        mathRole: 'جداسازی کامل متغیرهای نظارتی از متغیرهای ارزیابی.',
        unitOrRange: 'شرط پروتکل',
      },
      {
        id: 'twin_truth',
        symbolLatex: String.raw`s^{\text{true}}_{\text{twin}}`,
        nameFa: 'حقیقت پنهان معلوم در دوقلوی مصنوعی',
        intuition: 'شبیه‌سازی مزارع مجازی با شوری و آبیاری مشخص (ترجیحاً با مدل رشد پیچیده‌تر از مدل دانشجو + ابر واقعی) تا Precision/Recall بازیابی دقیق سنجیده شود.',
        mathRole: 'مبنای محاسبه AUROC، Lead-Time و F1 بدون برچسب میدانی.',
        unitOrRange: '[0, 1]',
      },
      {
        id: 'leak_test',
        symbolLatex: String.raw`\mathrm{AUPRC}_{\text{leak-test}}`,
        nameFa: 'تست نشت اطلاعات زمانی و مکانی',
        intuition: 'درهم‌ریختن برچسب‌ها یا استفاده از برش فضایی (Spatial Block CV): اگر در یک مزرعه هم‌مرز مدل ناگهان عالی شد ولی با حذف بلوک فضایی سقوط کرد، نشت مکانی داشته‌اید.',
        mathRole: 'آزمون منفی اجباری پیش از گزارش نهایی نتایج.',
        unitOrRange: '[0, 1]',
      },
    ],
  },

  // Chapter 21: Scale Engineering (Memory, AMP, CPU vs GPU)
  {
    id: 'eq_mem_amp',
    chapterId: 21,
    titleFa: 'بودجه‌بندی حافظه پیش از اجرا، آموزش مختلط (AMP) و گلوگاه IO در CPU/GPU',
    titleEn: 'Pre-Run Activation Footprint & Roofline Compute-to-IO Efficiency',
    sourceCitation: 'Williams et al. (Roofline, 2009) · Micikevicius et al. (AMP, 2018)',
    intuitionSummary:
      'بسیاری از شکست‌های کدنویسی علمی نه به‌خاطر ریاضی بد، بلکه به‌خاطر خطای OOM یا باطل‌ماندن GPU در انتظار خواندن فایل‌های ماهواره از دیسک رخ می‌دهند. با یک محاسبه ساده پیش از اجرا می‌فهمید حافظه فعال‌سازی و نسبت زمان محاسبه به انتقال داده چقدر است.',
    latex: String.raw`M_{\text{total}} \approx 4\,\Psi + 12\,\Psi_{\text{Adam}} + \underbrace{B \cdot T \cdot H \cdot L \cdot b_{\text{dtype}}}_{\text{حافظه فعال‌سازی (تحت کنترل AMP و Checkpointing)}}, \qquad T_{\text{epoch}} = \max\!\left(T_{\text{IO + H2D}},\, \frac{\mathrm{FLOPs}_{\text{step}}}{\mathrm{Perf}_{\text{device}}}\right)`,
    symbols: [
      {
        id: 'psi_adam',
        symbolLatex: String.raw`4\Psi + 12\Psi_{\text{Adam}}`,
        nameFa: 'حافظه وزن‌ها و حالت‌های بهینه‌ساز Adam',
        intuition: 'هر پارامتر با AdamW حدود ۱۶ بایت حافظه ثابت می‌خورد (وزن FP32، گرادیان، مومنتوم اول و دوم)؛ در حالی که در مدل‌های فیزیک‌مبنای سبک Ψ بسیار کوچک است.',
        mathRole: 'سربار ایستا بر حسب تعداد پارامترهای قابل یادگیری Ψ.',
        unitOrRange: 'بایت (Bytes)',
      },
      {
        id: 'b_dtype',
        symbolLatex: String.raw`b_{\text{dtype}} \in \{4\;\mathrm{FP32},\, 2\;\mathrm{BF16/FP16}\}`,
        nameFa: 'تأثیر دقت مختلط (AMP) روی حافظه',
        intuition: 'BF16 حافظه فعال‌سازی را نصف می‌کند بدون ریسک NaN شدن گرادیان‌ها مثل FP16؛ اما بخش حل‌گر ODE فیزیکی بهتر است در FP32 بماند.',
        mathRole: 'طول هر عدد ممیز شناور بر حسب بایت.',
        unitOrRange: '2 یا 4 بایت',
      },
      {
        id: 'io_bound',
        symbolLatex: String.raw`\max(T_{\text{IO + H2D}},\, T_{\text{compute}})`,
        nameFa: 'گلوگاه IO در مقایسه منصفانه CPU و GPU',
        intuition: 'برای یک ODE کوچک نیشکر روی ۲۰۰ مزرعه، انتقال داده به GPU ممکن است کندتر از اجرای مستقیم برداری روی CPU باشد! مقایسه منصفانه باید زمان کل آماده و بهینه را بسنجد.',
        mathRole: 'قانون سقف عملکرد (Roofline Pipeline Bottleneck).',
        unitOrRange: 'ثانیه / ایپاک',
      },
    ],
  },
];
