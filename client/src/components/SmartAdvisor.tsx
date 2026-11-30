import React, { useState } from 'react';
import { RecommendationResponse, Book } from '../types';
import { Sparkles, ArrowRight, ArrowLeft, Check, Layers, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { Candle } from './Candle';
import { MobileCandleToggle } from './CandleTorch';

interface SmartAdvisorProps {
  onSelectBook?: (book: Book) => void;
  candleAmbience?: boolean;
  onToggleCandle?: () => void;
}

export const SmartAdvisor: React.FC<SmartAdvisorProps> = ({
  onSelectBook,
  candleAmbience = false,
  onToggleCandle,
}) => {
  const { addBundleToCart, addToCart } = useCart();
  const [mode, setMode] = useState<'quiz' | 'natural'>('quiz');

  // Quiz State
  const [step, setStep] = useState<number>(1);
  const [selectedCategory, setSelectedCategory] = useState<string>('cat_psychology');
  const [selectedLevel, setSelectedLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [selectedTopic, setSelectedTopic] = useState<string>('فهم الذات والقلق');
  const [selectedLength, setSelectedLength] = useState<'short' | 'medium' | 'long' | 'any'>('short');

  // Natural Language State
  const [naturalQuery, setNaturalQuery] = useState<string>('');

  // Results State
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<RecommendationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bundleAdded, setBundleAdded] = useState(false);

  // Field Options tailored to Sanctuary
  const categories = [
    { id: 'cat_psychology', name: 'علم النفس والتعافي الداخلي', icon: '🧠', topics: ['فهم الذات والقلق', 'تحليل السلوك والشخصيات', 'علم نفس العلاقات', 'التعافي النفسي'] },
    { id: 'cat_literature', name: 'روايات الغموض ومقبرة الكتب', icon: '🏰', topics: ['أسرار مقبرة الكتب المنسية', 'روايات تاريخية وإنسانية', 'أدب الغموض والذاكرة'] },
    { id: 'cat_philosophy', name: 'الفلسفة وعزاءات الفكر', icon: '🧭', topics: ['فلسفة الحياة اليومية', 'تاريخ الفلسفة والأسئلة الوجودية', 'التفكير المنطقي'] },
    { id: 'cat_self_help', name: 'بناء العادات وتطوير الذات', icon: '✨', topics: ['بناء العادات اليومية', 'الإنتاجية وإدارة الوقت', 'المرونة والذكاء العاطفي'] },
  ];

  const currentCategoryData = categories.find(c => c.id === selectedCategory) || categories[0];

  const handleRunAdvisor = async (requestMode: 'quiz' | 'natural') => {
    setLoading(true);
    setError(null);
    setBundleAdded(false);

    try {
      const payload = requestMode === 'quiz' ? {
        mode: 'quiz',
        quiz: {
          category_id: selectedCategory,
          reader_level: selectedLevel,
          sub_topic: selectedTopic,
          preferred_length: selectedLength,
        }
      } : {
        mode: 'natural',
        query: naturalQuery,
      };

      const res = await fetch('/api/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'فشل جلب الترشيحات');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء إعداد الترشيحات');
    } finally {
      setLoading(false);
    }
  };

  const stepToBook = (step: any): Book => ({
    id: step.book_id,
    slug: step.slug,
    title: step.title,
    author: step.author,
    price: step.price,
    cover_image: step.cover_image,
    stock_quantity: step.stock_quantity ?? 5,
    category_id: step.category_id ?? selectedCategory,
    sub_topics: step.sub_topics ?? '',
    reader_level: (step.reader_level as any) || selectedLevel,
    page_count: step.page_count ?? 200,
    reading_time_hours: step.reading_time_hours ?? 4,
    why_read: step.why_read ?? '',
    is_bestseller: step.is_bestseller ?? 0,
    is_featured: step.is_featured ?? 0,
  });

  const getPrimaryBook = (): Book => {
    if (!result || !result.primary_recommendation) {
      return {
        id: '',
        slug: '',
        title: '',
        author: '',
        price: 0,
        cover_image: '',
        stock_quantity: 0,
        category_id: selectedCategory,
        sub_topics: '',
        reader_level: selectedLevel,
        page_count: 0,
        reading_time_hours: 0,
        why_read: '',
        is_bestseller: 0,
        is_featured: 0,
      };
    }
    const primary = result.primary_recommendation;
    const stepMatch = result.reading_path_steps?.find(s => s.book_id === primary.book_id) || result.reading_path_steps?.[0];
    return {
      id: primary.book_id,
      slug: primary.slug,
      title: primary.title,
      author: primary.author,
      price: primary.price,
      original_price: primary.original_price,
      cover_image: primary.cover_image,
      stock_quantity: stepMatch?.stock_quantity ?? (primary.in_stock ? 5 : 0),
      category_id: stepMatch?.category_id ?? selectedCategory,
      sub_topics: stepMatch?.sub_topics ?? '',
      reader_level: (stepMatch?.reader_level || primary.reader_level || selectedLevel) as any,
      page_count: primary.page_count ?? stepMatch?.page_count ?? 200,
      reading_time_hours: primary.reading_time_hours ?? stepMatch?.reading_time_hours ?? 4,
      why_read: primary.why_recommended || stepMatch?.why_read || '',
      is_bestseller: stepMatch?.is_bestseller ?? 0,
      is_featured: stepMatch?.is_featured ?? 0,
    };
  };

  const handleAddBundle = () => {
    if (!result || !result.reading_path_steps) return;
    const booksToAdd: Book[] = result.reading_path_steps.map(step => stepToBook(step));

    addBundleToCart(booksToAdd);
    setBundleAdded(true);
    setTimeout(() => setBundleAdded(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-3 sm:px-4 py-3 sm:py-8 space-y-4 sm:space-y-6 text-right">
      {/* Advisor Header Banner - Gothic Sanctuary Style */}
      <div className="bg-gradient-to-br from-[#1c1424] via-[#120f17] to-[#0d0b0f] text-[#ede6d6] rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-2xl border border-amber-900/50 sm:border-2 candle-glow relative overflow-hidden">
        <div className="absolute -top-10 -left-10 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5 sm:mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold">
              <span>🗝️</span>
              <span>مستشار حارس مقبرة الكتب المنسية</span>
            </div>
            {onToggleCandle && (
              <MobileCandleToggle
                isActive={candleAmbience}
                onToggle={onToggleCandle}
              />
            )}
          </div>
          <h2 className="text-lg sm:text-2xl font-black font-readex text-amber-100 mb-2 leading-snug sm:leading-tight">
            «لا تضع وقتك في حيرة الاختيار.. أخبر الحارس ليصمم مسار قراءتك»
          </h2>
          <p className="text-stone-300 text-xs sm:text-sm max-w-xl leading-relaxed font-readex">
            محرك ترشيح هجين دائم يطابق شغفك ومستواك القرائي مع المخطوطات والكتب الورقية المحفوظة في المقبرة، مع مسار قراءة متدرج من كتابين أو ثلاثة بخصم باقة خاص 10%.
          </p>

          {/* Mode Switcher */}
          <div className="mt-4 sm:mt-5 grid grid-cols-2 sm:inline-flex gap-1 p-1 bg-black/40 rounded-2xl border border-amber-900/40">
            <button
              onClick={() => { setMode('quiz'); setResult(null); }}
              className={`px-2 sm:px-4 py-2.5 sm:py-2 rounded-xl text-[11px] min-[375px]:text-xs sm:text-sm font-bold transition-all text-center whitespace-nowrap ${
                mode === 'quiz'
                  ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <span className="sm:hidden">🗝️ استشارة 3 خطوات</span>
              <span className="hidden sm:inline">🗝️ استشارة الـ 3 خطوات (الأكثر دقة)</span>
            </button>
            <button
              onClick={() => { setMode('natural'); setResult(null); }}
              className={`px-2 sm:px-4 py-2.5 sm:py-2 rounded-xl text-[11px] min-[375px]:text-xs sm:text-sm font-bold transition-all text-center whitespace-nowrap ${
                mode === 'natural'
                  ? 'bg-amber-500 text-stone-950 font-black shadow-md'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              <span className="sm:hidden">📜 وصف حر للحارس</span>
              <span className="hidden sm:inline">📜 وصف حر كما تحدث حارس المقبرة</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mode A: 3-Step Interactive Quiz */}
      {mode === 'quiz' && !result && (
        <div className="bg-[#15121b] rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-amber-900/40 shadow-xl space-y-5 sm:space-y-6 animate-fade-in">
          {/* Progress Indicators */}
          <div className="flex items-center justify-between gap-2 pb-3.5 sm:pb-4 border-b border-amber-900/30">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-7 h-7 rounded-full bg-amber-500 text-stone-950 text-xs font-black flex items-center justify-center shrink-0">
                {step}
              </span>
              <span className="text-xs sm:text-sm font-bold text-amber-100 font-readex leading-snug">
                {step === 1 && 'الخطوة 1: اختر أروقة المعرفة التي تود استكشافها'}
                {step === 2 && 'الخطوة 2: ما هو مستوى قراءتك الحالي في هذا الميدان؟'}
                {step === 3 && 'الخطوة 3: حدد الموضوع الفرعي وحجم الكتاب'}
              </span>
            </div>
            <span className="text-xs text-amber-500/80 font-readex whitespace-nowrap shrink-0">خطوة {step} من 3</span>
          </div>

          {/* Step 1: Category Selection */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedTopic(cat.topics[0]);
                    }}
                    className={`p-4 rounded-2xl border text-right transition-all flex items-center gap-3.5 ${
                      selectedCategory === cat.id
                        ? 'border-amber-500 bg-amber-950/40 ring-1 ring-amber-500/30'
                        : 'border-stone-800 bg-[#181420] hover:border-amber-900'
                    }`}
                  >
                    <span className="text-2xl p-2 rounded-xl bg-black/40 border border-stone-800">{cat.icon}</span>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-amber-100 font-readex">{cat.name}</h4>
                      <p className="text-[10px] text-stone-400 line-clamp-1">{cat.topics.join(' • ')}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-black flex items-center gap-2 shadow-md transition-all"
                >
                  <span>التالي: تحديد المستوى</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Reading Level Selection */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => setSelectedLevel('beginner')}
                  className={`p-4 rounded-2xl border text-right transition-all ${
                    selectedLevel === 'beginner'
                      ? 'border-amber-500 bg-amber-950/40 ring-1 ring-amber-500/30'
                      : 'border-stone-800 bg-[#181420] hover:border-amber-900'
                  }`}
                >
                  <span className="text-lg block mb-1">🌱 مبتدئ</span>
                  <h4 className="text-xs sm:text-sm font-bold text-amber-100 mb-1 font-readex">مدخل تأسيسي مبسط</h4>
                  <p className="text-[10px] text-stone-400">لغة سلسة خالية من التعقيد، سريعة الفهم وتطبيقية فوراً.</p>
                </button>

                <button
                  onClick={() => setSelectedLevel('intermediate')}
                  className={`p-4 rounded-2xl border text-right transition-all ${
                    selectedLevel === 'intermediate'
                      ? 'border-amber-500 bg-amber-950/40 ring-1 ring-amber-500/30'
                      : 'border-stone-800 bg-[#181420] hover:border-amber-900'
                  }`}
                >
                  <span className="text-lg block mb-1">🌿 قارئ متوسط</span>
                  <h4 className="text-xs sm:text-sm font-bold text-amber-100 mb-1 font-readex">فهم أعمق وتطبيقات</h4>
                  <p className="text-[10px] text-stone-400">قرأت بعض العناوين وتريد تشريحاً عملياً وعلمياً معمقاً.</p>
                </button>

                <button
                  onClick={() => setSelectedLevel('advanced')}
                  className={`p-4 rounded-2xl border text-right transition-all ${
                    selectedLevel === 'advanced'
                      ? 'border-amber-500 bg-amber-950/40 ring-1 ring-amber-500/30'
                      : 'border-stone-800 bg-[#181420] hover:border-amber-900'
                  }`}
                >
                  <span className="text-lg block mb-1">🌳 متعمق وباحث</span>
                  <h4 className="text-xs sm:text-sm font-bold text-amber-100 mb-1 font-readex">أمهات الكتب وأصولها</h4>
                  <p className="text-[10px] text-stone-400">أطروحات عميقة وأعمال تأسيسية أصيلة بدون تبسيط مخل.</p>
                </button>
              </div>

              <div className="pt-4 flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-stone-800 text-stone-400 text-xs sm:text-sm font-semibold flex items-center gap-1.5"
                >
                  <ArrowRight className="w-4 h-4" />
                  السابق
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-black flex items-center gap-2 shadow-md transition-all"
                >
                  <span>التالي: تحديد الهدف</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Sub-topic & Length */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-amber-200 block mb-2 font-readex">
                  الموضوع الفرعي الذي ترغب بالتركيز عليه:
                </label>
                <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2">
                  {currentCategoryData.topics.map(topic => (
                    <button
                      key={topic}
                      onClick={() => setSelectedTopic(topic)}
                      className={`p-3 rounded-xl text-xs font-bold text-right border transition-all ${
                        selectedTopic === topic
                          ? 'border-amber-500 bg-amber-500 text-stone-950 font-black shadow-sm'
                          : 'border-stone-800 bg-[#181420] text-stone-300 hover:border-amber-900'
                      }`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-amber-200 block mb-2 font-readex">
                  حجم الكتاب المفضل:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSelectedLength('short')}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedLength === 'short'
                        ? 'border-amber-500 bg-amber-950/50 text-amber-300'
                        : 'border-stone-800 bg-[#181420] text-stone-400'
                    }`}
                  >
                    <span>خفيف</span>
                    <span className="text-[10px] opacity-85">أقل من 250 ص</span>
                  </button>
                  <button
                    onClick={() => setSelectedLength('medium')}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedLength === 'medium'
                        ? 'border-amber-500 bg-amber-950/50 text-amber-300'
                        : 'border-stone-800 bg-[#181420] text-stone-400'
                    }`}
                  >
                    <span>متوسط</span>
                    <span className="text-[10px] opacity-85"><span dir="ltr">250–400</span> ص</span>
                  </button>
                  <button
                    onClick={() => setSelectedLength('any')}
                    className={`py-2.5 px-2 rounded-xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedLength === 'any'
                        ? 'border-amber-500 bg-amber-950/50 text-amber-300'
                        : 'border-stone-800 bg-[#181420] text-stone-400'
                    }`}
                  >
                    <span>أي حجم</span>
                    <span className="text-[10px] opacity-85">كل الأحجام</span>
                  </button>
                </div>
              </div>

              <div className="pt-3 flex justify-between items-center gap-2">
                <button
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 rounded-xl border border-stone-800 text-stone-400 text-xs sm:text-sm font-semibold flex items-center gap-1.5 shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                  السابق
                </button>
                <button
                  onClick={() => handleRunAdvisor('quiz')}
                  disabled={loading}
                  className="px-5 sm:px-6 py-3 sm:py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-black flex items-center gap-2 shadow-xl candle-glow transition-all whitespace-nowrap"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>الحارس يفتش...</span>
                    </>
                  ) : (
                    <>
                      <span>🗝️ كشف مسار القراءة</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode B: Natural Language Arabic Search */}
      {mode === 'natural' && !result && (
        <div className="bg-[#15121b] rounded-2xl sm:rounded-3xl p-4 sm:p-7 border border-amber-900/40 shadow-xl space-y-4 animate-fade-in">
          <label className="text-xs sm:text-sm font-bold text-amber-100 block font-readex">
            صف لحارس المقبرة ما تبحث عنه أو المشكلة التي تريد حلاً لها:
          </label>
          <div className="relative">
            <textarea
              rows={3}
              value={naturalQuery}
              onChange={e => setNaturalQuery(e.target.value)}
              placeholder="مثال: رشح لي كتاب في علم النفس للمبتدئين يفهمني السلوك البشري وعلاقاتي بدون تعقيد أكاديمي..."
              className="w-full p-3.5 sm:p-4 rounded-2xl border border-amber-900/40 bg-[#181420] text-amber-100 text-base sm:text-sm placeholder:text-xs sm:placeholder:text-sm focus:outline-none focus:border-amber-500 resize-none placeholder:text-stone-500"
            />
          </div>

          {/* Quick suggestions chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-stone-400 font-medium">مخطوطات شائعة:</span>
            {[
              'أسرار مقبرة الكتب المنسية وظل الريح',
              'علم نفس للمبتدئين لفهم الذات',
              'عزاءات الفلسفة والتفكير الهادئ',
              'بناء العادات والتخلص من التسويف',
            ].map(prompt => (
              <button
                key={prompt}
                onClick={() => setNaturalQuery(prompt)}
                className="text-[10px] px-2.5 py-1 rounded-lg bg-black/40 hover:bg-amber-950/50 text-amber-300 border border-stone-800 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => handleRunAdvisor('natural')}
              disabled={loading || !naturalQuery.trim()}
              className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 text-xs sm:text-sm font-black flex items-center gap-2 shadow-lg candle-glow transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>جاري البحث...</span>
                </>
              ) : (
                <>
                  <span>🗝️ استخراج مسار القراءة</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Living Cathedral Candle Loader */}
      {loading && (
        <div className="p-8 sm:p-12 rounded-3xl bg-[#15111c] border border-amber-500/40 text-center space-y-4 animate-fade-in shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent pointer-events-none" />
          
          {/* Artisanal Masterwork Cathedral Candle */}
          <div className="flex justify-center py-2">
            <Candle
              size="xl"
              state="lit"
              withPlate={true}
              withGlow={true}
              withEmbers={true}
            />
          </div>

          <h4 className="text-base font-bold font-readex text-amber-100">
            حارس المقبرة يضيء ممرات الكتب المنسية...
          </h4>
          <p className="text-xs text-amber-400/80 max-w-sm mx-auto font-readex leading-relaxed">
            نستحضر لك حكمة الأرفف ونستخرج مسار القراءة الأنسب لشغفك ومستواك القرائي.
          </p>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs sm:text-sm">
          ⚠️ {error}
        </div>
      )}

      {/* Results View - Gothic Sanctuary Reading Path */}
      {result && (
        <div className="space-y-5 sm:space-y-6 animate-fade-in">
          {/* Reset / New Search Action */}
          <div className="flex items-center justify-between gap-2.5 bg-[#16131d] p-3 rounded-2xl border border-amber-900/30 text-xs">
            <span className="text-amber-200/90 font-readex leading-relaxed">
              💡 {result.intent_summary}
            </span>
            <button
              onClick={() => setResult(null)}
              className="px-3 py-2 rounded-xl bg-amber-500/20 text-amber-300 font-bold hover:bg-amber-500 hover:text-stone-950 border border-amber-500/40 whitespace-nowrap shrink-0 transition-colors"
            >
              استشارة جديدة ↺
            </button>
          </div>

          {/* Primary Recommendation Card */}
          <div className="bg-[#15121b] rounded-2xl sm:rounded-3xl p-4 sm:p-7 border-2 border-amber-500 shadow-2xl relative overflow-hidden candle-glow">
            <div className="absolute top-0 left-0 bg-amber-500 text-stone-950 text-[10px] font-black px-3.5 py-1 rounded-br-2xl flex items-center gap-1 shadow-md">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>الترشيح الأول ({Math.round(result.primary_recommendation.match_score * 100)}% تطابق)</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-5 pt-7 sm:pt-4">
              <div
                onClick={() => onSelectBook && onSelectBook(getPrimaryBook())}
                role={onSelectBook ? "button" : undefined}
                tabIndex={onSelectBook ? 0 : undefined}
                aria-label={onSelectBook ? `عرض تفاصيل كتاب ${result.primary_recommendation.title}` : undefined}
                onKeyDown={e => {
                  if (onSelectBook && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectBook(getPrimaryBook());
                  }
                }}
                className={`w-32 aspect-[3/4] rounded-2xl overflow-hidden bg-stone-900 shadow-xl shrink-0 mx-auto sm:mx-0 border border-amber-900/40 ${
                  onSelectBook ? 'cursor-pointer hover:border-amber-400 hover:scale-[1.02] transition-all' : ''
                }`}
              >
                <img
                  src={result.primary_recommendation.cover_image}
                  alt={result.primary_recommendation.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-3 text-right">
                <div>
                  <h3
                    onClick={() => onSelectBook && onSelectBook(getPrimaryBook())}
                    role={onSelectBook ? "button" : undefined}
                    tabIndex={onSelectBook ? 0 : undefined}
                    onKeyDown={e => {
                      if (onSelectBook && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelectBook(getPrimaryBook());
                      }
                    }}
                    className={`text-base sm:text-xl font-black font-readex text-amber-100 leading-snug mb-1 ${
                      onSelectBook ? 'cursor-pointer hover:text-amber-400 transition-colors' : ''
                    }`}
                  >
                    {result.primary_recommendation.title}
                  </h3>
                  <p className="text-xs text-amber-400 font-medium leading-normal mb-1">
                    تأليف: {result.primary_recommendation.author}
                  </p>
                </div>

                {/* Why Recommended Callout */}
                <div className="bg-amber-950/40 border border-amber-500/30 rounded-2xl p-3.5">
                  <span className="text-[11px] font-black text-amber-300 block mb-1">
                    🎯 لماذا اختار لك حارس المقبرة هذا الكتاب؟
                  </span>
                  <p className="text-xs text-stone-200 leading-relaxed font-readex">
                    {result.primary_recommendation.why_recommended}
                  </p>
                </div>

                {/* Key Takeaways */}
                <div>
                  <span className="text-[10px] font-bold text-amber-400/80 block mb-1.5 font-readex">
                    ✦ أبرز ما ستخرج به من هذه المخطوطة:
                  </span>
                  <ul className="space-y-1">
                    {result.primary_recommendation.key_takeaways.map((point, i) => (
                      <li key={i} className="text-xs text-stone-300 flex items-center gap-1.5 font-readex">
                        <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Direct Action for Book 1 */}
                <div className="pt-2 flex items-center justify-between border-t border-amber-900/30">
                  <span className="text-base font-bold text-amber-400">
                    {result.primary_recommendation.price} ج.م
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addToCart(getPrimaryBook());
                    }}
                    className="px-3.5 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-200 text-xs font-bold border border-amber-900/40 transition-colors"
                  >
                    تبنّ هذا الكتاب منفرداً
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Progressive Reading Path Section */}
          {result.reading_path_steps && result.reading_path_steps.length > 1 && (
            <div className="bg-[#15121b] rounded-3xl p-5 sm:p-7 border border-amber-900/40 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-900/30">
                <div>
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-amber-400" />
                    <h3 className="text-base font-bold font-readex text-amber-100">
                      {result.reading_path_title}
                    </h3>
                  </div>
                  <p className="text-[11px] text-stone-400 mt-0.5 font-readex">
                    مسار قراءة متدرج من {result.reading_path_steps.length} كتب مصممة لتنقلك خطوة بخطوة
                  </p>
                </div>

                <span className="self-start sm:self-auto px-3 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  خصم الباقة: {result.bundle_discount_percent}% عند طلب المسار كاملاً
                </span>
              </div>

              {/* Steps Progression Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {result.reading_path_steps.map((stepItem) => (
                  <div
                    key={stepItem.book_id}
                    onClick={() => onSelectBook && onSelectBook(stepToBook(stepItem))}
                    role={onSelectBook ? "button" : undefined}
                    tabIndex={onSelectBook ? 0 : undefined}
                    aria-label={onSelectBook ? `عرض تفاصيل كتاب ${stepItem.title}` : undefined}
                    onKeyDown={e => {
                      if (onSelectBook && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelectBook(stepToBook(stepItem));
                      }
                    }}
                    className={`bg-[#181420] rounded-2xl p-3 border border-amber-900/40 flex items-center gap-3 transition-all ${
                      onSelectBook ? 'cursor-pointer hover:border-amber-500/60 hover:bg-[#1d1828]' : ''
                    }`}
                  >
                    <div className="w-14 aspect-[3/4] rounded-lg overflow-hidden bg-stone-900 shrink-0 border border-amber-900/40">
                      <img
                        src={stepItem.cover_image}
                        alt={stepItem.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] font-bold text-amber-400 block mb-0.5">
                        {stepItem.step_label}
                      </span>
                      <h4 className="text-xs font-bold text-amber-100 truncate font-readex leading-snug mb-0.5">
                        {stepItem.title}
                      </h4>
                      <p className="text-[10px] text-stone-400 truncate mb-1 leading-normal">
                        {stepItem.author}
                      </p>
                      <span className="text-xs font-bold text-amber-400">
                        {stepItem.price} ج.م
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* 1-Click Add Full Reading Path to Cart with Bundle Discount */}
              <div className="pt-3">
                <button
                  onClick={handleAddBundle}
                  className={`w-full py-4 px-6 rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl candle-glow transition-all ${
                    bundleAdded
                      ? 'bg-amber-400 text-stone-950'
                      : 'bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 text-stone-950 active:scale-[0.98]'
                  }`}
                >
                  {bundleAdded ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>تمت إضافة مسار القراءة كاملاً لصندوقك بخصم {result.bundle_discount_percent}%!</span>
                    </>
                  ) : (
                    <>
                      <span>🗝️ أضف المسار الكامل لصندوقك بخصم الباقة ({result.bundle_discount_percent}%)</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
