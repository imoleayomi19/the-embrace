import { useMemo, useState, useEffect, useLayoutEffect, useRef } from "react";
import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { getShopProduct, shopProducts, type SolarProduct } from "../data/shopProducts";

type ShopRestoreSnapshot = {
  productId: string;
  scrollY: number;
  application: string;
  brand: string;
  powerSize: string;
  systemCategory: ShopSystemCategoryFilter;
};

type ShopSystemCategoryFilter = "all" | "sms" | "felicity";

const SHOP_SYSTEM_FILTER_KEY = "shop-system-category-filter";

let pendingShopRestore: ShopRestoreSnapshot | null = null;

function getProductSystemCategory(product: SolarProduct): Exclude<ShopSystemCategoryFilter, "all"> | null {
  const systemBadge = product.systemBadge?.toLowerCase() ?? "";
  if (systemBadge.includes("felicity")) return "felicity";
  if (systemBadge.includes("sms") || product.brand.toLowerCase() === "sms") return "sms";
  return null;
}

function interleaveProductsBySystem(products: SolarProduct[]) {
  const smsProducts = products.filter((product) => getProductSystemCategory(product) === "sms");
  const felicityProducts = products.filter((product) => getProductSystemCategory(product) === "felicity");
  const otherProducts = products.filter((product) => getProductSystemCategory(product) === null);
  const mixedProducts: SolarProduct[] = [];

  for (let index = 0; index < Math.max(smsProducts.length, felicityProducts.length); index += 1) {
    if (smsProducts[index]) mixedProducts.push(smsProducts[index]);
    if (felicityProducts[index]) mixedProducts.push(felicityProducts[index]);
  }

  return [...mixedProducts, ...otherProducts];
}

function getSavedSystemCategoryFilter(): ShopSystemCategoryFilter {
  const savedFilter = sessionStorage.getItem(SHOP_SYSTEM_FILTER_KEY);
  return savedFilter === "sms" || savedFilter === "felicity" ? savedFilter : "all";
}

function formatPrice(value: number) {
  return `${value.toLocaleString("en-NG")}`;
}

function getProductCardId(product: SolarProduct) {
  const identifier = product.name.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `product-${identifier}`;
}

const HERO_PRODUCTS = ["4KW", "6KW", "8KW", "12KW"].flatMap((powerSize) =>
  shopProducts
    .filter((product) => product.brand === "IVEM" && product.powerSize === powerSize)
    .slice(0, 3)
);

// Full Cloudinary URLs. No leading "/" - that would make the browser look for the file on your own site.
const HERO_SLIDES = [
  "https://res.cloudinary.com/ubznmcom/video/upload/v1797841300/shop-hero.mp4",
  "https://res.cloudinary.com/ubznmcom/video/upload/v1797841299/shop-hero-1.mp4",
];

function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const videoRefs = useRef<Array<HTMLVideoElement | null>>([]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  // Only the visible slide plays; the others are paused to save bandwidth and battery.
  useEffect(() => {
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index === activeSlide) {
        video.play().catch(() => {
          /* autoplay can be blocked; the video stays on its first frame */
        });
      } else {
        video.pause();
      }
    });
  }, [activeSlide]);

  const changeSlide = (direction: number) => {
    setActiveSlide((current) => (current + direction + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  return (
    <section
      className="relative mt-16 aspect-[12/5] w-full overflow-hidden bg-[#0A2540] sm:mt-20 lg:mt-24 lg:aspect-auto lg:h-[400px]"
      aria-label="Complete hybrid package highlights"
    >
      {HERO_SLIDES.map((src, index) => (
        <div
          key={src}
          aria-hidden={index !== activeSlide}
          className={`absolute inset-0 transition-opacity duration-700 ${
            index === activeSlide ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          {/* Mobile/tablet: show the full video on the navy background. Desktop: fill the banner. */}
          <video
            ref={(element) => {
              videoRefs.current[index] = element;
            }}
            src={src}
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay={index === 0}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden="true"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
      ))}

      <button
        type="button"
        onClick={() => changeSlide(-1)}
        aria-label="Previous hero slide"
        className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-900 shadow-lg transition hover:scale-110 hover:bg-white sm:left-5 sm:p-3"
      >
        <ChevronLeft className="h-5 w-5 sm:h-7 sm:w-7" />
      </button>
      <button
        type="button"
        onClick={() => changeSlide(1)}
        aria-label="Next hero slide"
        className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-900 shadow-lg transition hover:scale-110 hover:bg-white sm:right-5 sm:p-3"
      >
        <ChevronRight className="h-5 w-5 sm:h-7 sm:w-7" />
      </button>

      <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 gap-2 lg:bottom-6">
        {HERO_SLIDES.map((src, index) => (
          <button
            key={src}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`Show hero slide ${index + 1}`}
            aria-current={index === activeSlide}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === activeSlide ? "w-8 bg-[#D97706]" : "w-2 bg-white/70 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

function FeaturedImageSlider({ onProductClick }: { onProductClick: (product: SolarProduct) => void }) {
  const [activePage, setActivePage] = useState(0);
  const pageCount = Math.ceil(HERO_PRODUCTS.length / 2);
  const featuredProducts = [
    HERO_PRODUCTS[(activePage * 2) % HERO_PRODUCTS.length],
    HERO_PRODUCTS[(activePage * 2 + 1) % HERO_PRODUCTS.length],
  ];

  useEffect(() => {
    if (pageCount < 2) return;
    const interval = window.setInterval(() => {
      setActivePage((current) => (current + 1) % pageCount);
    }, 4000);
    return () => window.clearInterval(interval);
  }, [pageCount]);

  const changePage = (direction: number) => {
    setActivePage((current) => (current + direction + pageCount) % pageCount);
  };

  return (
    <div>
      <div className="relative">
        <div className="grid grid-cols-2 gap-5">
          {featuredProducts.map((product) => (
            <Link
              key={product.slug}
              to={`/shop/${product.slug}`}
              state={{ fromShop: true }}
              onClick={() => onProductClick(product)}
              aria-label={`View ${product.name}`}
              className="block aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
            >
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover"
                draggable={false}
              />
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={() => changePage(-1)}
          aria-label="Previous featured products"
          className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-900 shadow-md transition hover:bg-white"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => changePage(1)}
          aria-label="Next featured products"
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-900 shadow-md transition hover:bg-white"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {Array.from({ length: pageCount }, (_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setActivePage(index)}
            aria-label={`Show featured product pair ${index + 1}`}
            aria-current={index === activePage}
            className={`h-2 rounded-full transition-all ${
              index === activePage ? "w-7 bg-primary" : "w-2 bg-slate-300 hover:bg-slate-400"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/* "What do you want to power?" section - commented out. Uncomment this block,
   the <Recommender /> line in Catalog, and the full lucide-react import to restore it.

function Recommender() {
  const [query, setQuery] = useState("");
  const [recommendation, setRecommendation] = useState<SolarProduct | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [form, setForm] = useState({ fullName: "", phone: "", address: "" });

  const salesEmail = "sales@embracetechng.com";
  const salesPhone = "+2349110152566";

  function recommend() {
    const normalized = query.toLowerCase();
    const recommendedSlug = normalized.includes("commercial") || normalized.includes("office")
      ? "deye-dxlv-15kw"
      : normalized.includes("ac") && (normalized.match(/ac/g)?.length ?? 0) > 2
        ? "ivem-10kw"
        : normalized.includes("ac")
          ? "ivem-6kw"
          : "ivem-4kw";
    setRecommendation(getShopProduct(recommendedSlug) ?? null);
    setIsSubmitted(false);
    setIsFormOpen(true);
  }

  function submitRecommendation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = `New Power Recommendation Request - ${form.fullName}`;
    const body = [
      `Power Need: ${query}`,
      `Name: ${form.fullName}`,
      `Phone: ${form.phone}`,
      `Address: ${form.address}`,
    ].join("\n");

    window.location.href = `mailto:${salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setIsSubmitted(true);
  }

  return (
    <section className="border-y border-slate-200 bg-white px-4 py-14 md:py-20">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <h2 className="mt-3 font-anton text-3xl text-primary sm:text-4xl">What do you want to power?</h2>
          <p className="mt-4 font-poppins text-sm leading-7 text-slate-600">
            Tell us what matters most and we will point you toward a practical starting package.
          </p>
        </div>
        <div className="mt-8 flex flex-col gap-3 md:flex-row">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && recommend()}
            placeholder="Tell us what you want to power. e.g 2 ACs, Fridge, 10 lights"
            className="min-h-14 flex-1 rounded-sm border border-slate-300 bg-slate-50 px-5 font-poppins text-sm text-slate-800 outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
          <button
            type="button"
            onClick={recommend}
            className="inline-flex min-h-14 items-center justify-center gap-2 rounded-sm bg-primary px-6 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-secondary hover:text-primary"
          >
            <Lightbulb className="h-4 w-4" />
            Get Recommendation
          </button>
        </div>
        {recommendation && (
          <div className="mt-6 flex flex-col gap-3 border-l-4 border-secondary bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-montserrat text-sm font-semibold text-slate-800">
              We recommend {recommendation.name} Package
            </p>
            <Link
              to={`/shop/${recommendation.slug}`}
              className="inline-flex items-center gap-2 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-primary hover:text-secondary"
            >
              View product <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>

      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-primary/70 px-4 py-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="recommendation-form-title"
        >
          <div className="relative max-h-full w-full max-w-lg overflow-y-auto rounded-sm bg-white p-6 shadow-2xl sm:p-8">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 hover:text-primary"
              aria-label="Close recommendation form"
            >
              <X className="h-5 w-5" />
            </button>

            {isSubmitted ? (
              <div className="flex flex-col items-center gap-4 pt-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary/20 text-primary">
                  <Lightbulb className="h-7 w-7" />
                </div>
                <h3 id="recommendation-form-title" className="font-anton text-2xl text-primary">Request Ready</h3>
                <p className="font-poppins text-sm leading-6 text-slate-600">
                  Your email app should now have a message addressed to our sales team. You can also call us directly.
                </p>
                <a
                  href={`tel:${salesPhone}`}
                  className="inline-flex items-center gap-2 rounded-sm bg-secondary px-6 py-3 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-primary transition hover:bg-alternative"
                >
                  <Phone className="h-4 w-4" />
                  Call sales
                </a>
              </div>
            ) : (
              <form onSubmit={submitRecommendation} className="flex flex-col gap-5">
                <div className="pr-8">
                  <h3 id="recommendation-form-title" className="font-anton text-2xl text-primary">Get your recommendation</h3>
                  <p className="mt-2 font-poppins text-sm leading-6 text-slate-600">
                    Share your details and our sales team will help you choose the right package.
                  </p>
                </div>
                <div>
                  <label htmlFor="recommendation-name" className="mb-2 block font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-slate-600">Full Name</label>
                  <input
                    id="recommendation-name"
                    required
                    value={form.fullName}
                    onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                    className="w-full rounded-sm border border-slate-300 px-4 py-3 font-poppins text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                  />
                </div>
                <div>
                  <label htmlFor="recommendation-phone" className="mb-2 block font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-slate-600">Phone</label>
                  <input
                    id="recommendation-phone"
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    className="w-full rounded-sm border border-slate-300 px-4 py-3 font-poppins text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                  />
                </div>
                <div>
                  <label htmlFor="recommendation-address" className="mb-2 block font-montserrat text-xs font-bold uppercase tracking-[0.12em] text-slate-600">Address</label>
                  <textarea
                    id="recommendation-address"
                    required
                    rows={3}
                    value={form.address}
                    onChange={(event) => setForm({ ...form, address: event.target.value })}
                    className="w-full resize-none rounded-sm border border-slate-300 px-4 py-3 font-poppins text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm bg-primary px-6 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-secondary hover:text-primary"
                >
                  Send to sales
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

*/
const SLIDE_INTERVAL = 3000; // ms between automatic slides

function ProductImageSlider({
  images,
  alt,
  href,
  onNavigate,
  className = "aspect-[3/4]",
}: {
  images: string[];
  alt: string;
  href?: string; // when set, tapping the image opens the product page
  onNavigate?: () => void;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = images.length;
  const reduceMotion =
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Auto-slide. The timer restarts after every change, so a manual swipe
  // or dot tap always gets a full 3 seconds before the next slide.
  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % count), SLIDE_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [index, paused, count, reduceMotion]);

  function onPointerDown(event: React.PointerEvent) {
    startX.current = event.clientX;
    swiped.current = false;
    setPaused(true);
  }

  function onPointerUp(event: React.PointerEvent) {
    if (startX.current !== null && count > 1) {
      const distance = event.clientX - startX.current;
      if (Math.abs(distance) > 40) {
        swiped.current = true;
        setIndex((current) => (distance < 0 ? (current + 1) % count : (current - 1 + count) % count));
      }
    }
    startX.current = null;
    setPaused(false);
  }

  // A swipe must not count as a click on the link
  function onClickCapture(event: React.MouseEvent) {
    if (swiped.current) {
      event.preventDefault();
      event.stopPropagation();
      swiped.current = false;
      return;
    }
    onNavigate?.();
  }

  const track = (
    <div
      className="flex h-full transition-transform duration-500 ease-out"
      style={{ transform: `translateX(-${index * 100}%)` }}
    >
      {images.map((src, i) => (
        <div key={src} className="relative h-full w-full shrink-0">
          {/* Blurred copy fills the sides so there are no empty bars */}
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl"
          />
          <img
            src={src}
            alt={`${alt} - photo ${i + 1} of ${count}`}
            draggable={false}
            loading={i === 0 ? "eager" : "lazy"}
            className="relative h-full w-full object-contain"
          />
        </div>
      ))}
    </div>
  );

  return (
    <div
      className={`relative touch-pan-y select-none overflow-hidden bg-slate-100 ${className}`}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { startX.current = null; setPaused(false); }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {href ? (
        <Link to={href} state={{ fromShop: true }} onClickCapture={onClickCapture} aria-label={`View ${alt}`} className="block h-full">
          {track}
        </Link>
      ) : (
        track
      )}

      {count > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={`pointer-events-auto h-2 rounded-full shadow transition-all duration-300 ${i === index ? "w-5 bg-secondary" : "w-2 bg-white/80 hover:bg-white"
                }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProductCard({
  product,
  onProductClick,
}: {
  product: SolarProduct;
  onProductClick: () => void;
}) {
  const startingPrice = product.configurations.reduce<number | null>((lowest, option) =>
    option.price === null ? lowest : lowest === null ? option.price : Math.min(lowest, option.price), null);

  return (
    <article id={getProductCardId(product)} className="group flex h-full flex-col overflow-hidden rounded-sm bg-white shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="px-4 pb-3 pt-4 text-center">
        <span className="inline-flex rounded-full bg-[#FFF8E1] px-3 py-1 font-montserrat text-[10px] font-bold uppercase tracking-[0.12em] text-[#9A5B12]">
          {product.systemBadge ?? (product.brand.startsWith("DEYE") ? "Deye systems" : `${product.brand} system`)}
        </span>
      </div>

      <ProductImageSlider images={product.images} alt={product.name} href={`/shop/${product.slug}`} onNavigate={onProductClick} />

      <Link to={`/shop/${product.slug}`} state={{ fromShop: true }} onClick={onProductClick} className="flex flex-1 flex-col items-center px-4 pb-2 pt-4 text-center" aria-label={`View ${product.name}`}>
        <p className="text-xs text-slate-500">{product.powerSize.replace("KW", "kVA")} Hybrid Power Solar System</p>
        <h3 className="mt-2 font-montserrat text-lg font-bold text-slate-900">{product.name}</h3>
        <p className="mt-3 font-montserrat text-base font-bold text-primary">
          From {formatPrice(startingPrice ?? product.price)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {product.configurations.length} {product.configurations.length === 1 ? "Configuration" : "Configurations"} Available
        </p>
      </Link>

      <div className="flex flex-wrap items-center justify-center gap-2 px-4 pb-5 pt-3">
        <Link
          to={`/shop/${product.slug}`}
          state={{ fromShop: true }}
          onClick={onProductClick}
          className="inline-flex items-center justify-center rounded-sm border border-secondary px-3 py-2 font-montserrat text-xs font-bold text-secondary transition hover:bg-secondary hover:text-primary"
        >
          View Product Details
        </Link>
        {/*
        <button
          type="button"
          onClick={() => addToCart({
            id: `${product.slug}:${startingConfiguration?.id ?? "default"}`,
            productName: product.name,
            configurationName: startingConfiguration?.solar ?? "Standard package",
            price: startingConfiguration ? startingConfiguration.price : product.price,
          })}
          aria-label={`Add ${product.name} to cart`}
          className="inline-flex items-center justify-center gap-2 rounded-sm bg-primary px-3 py-2 font-montserrat text-xs font-bold text-white transition hover:bg-secondary hover:text-primary"
        >
          <ShoppingCart className="h-4 w-4" />
          Add to Cart
        </button>
        */}
      </div>
    </article>
  );
}

function ProductFilters({
  application,
  brand,
  powerSize,
  setApplication,
  setBrand,
  setPowerSize,
  onClearFilters,
}: {
  application: string;
  brand: string;
  powerSize: string;
  setApplication: (value: string) => void;
  setBrand: (value: string) => void;
  setPowerSize: (value: string) => void;
  onClearFilters: () => void;
}) {
  const selectClass = "h-12 w-full appearance-none rounded border border-slate-200 bg-white px-4 pr-10 font-montserrat text-xs font-semibold text-slate-700 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20";
  const filters = [
    { label: "Application", value: application, setter: setApplication, options: ["All", "Residential", "Commercial / Industrial"] },
    { label: "Brand", value: brand, setter: setBrand, options: ["All", "IVEM", "SMS"] },
    { label: "Power Size", value: powerSize, setter: setPowerSize, options: ["All", ...new Set(shopProducts.map((product) => product.powerSize))] },
  ];

  return (
    <aside className="h-fit w-full rounded-lg border border-slate-200 border-t-4 border-t-[#F59E0B] bg-white p-5 lg:w-[280px]">
      <h2 className="mb-5 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-slate-800">
        Filters
      </h2>
      <div className="space-y-5">
        {filters.map((filter) => (
          <label key={filter.label} className="block">
            <span className="mb-2 block font-montserrat text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
              {filter.label}
            </span>
            <span className="relative block">
              <select
                value={filter.value}
                onChange={(event) => filter.setter(event.target.value)}
                className={selectClass}
              >
                {filter.options.map((option) => <option key={option}>{option}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </span>
          </label>
        ))}
        <button
          type="button"
          onClick={onClearFilters}
          className="text-xs font-semibold text-[#D97706] underline-offset-2 hover:underline"
        >
          Clear Filters
        </button>
      </div>
    </aside>
  );
}

function SystemCategoryTabs({
  category,
  setCategory,
}: {
  category: ShopSystemCategoryFilter;
  setCategory: (value: ShopSystemCategoryFilter) => void;
}) {
  const counts = {
    all: shopProducts.length,
    sms: shopProducts.filter((product) => getProductSystemCategory(product) === "sms").length,
    felicity: shopProducts.filter((product) => getProductSystemCategory(product) === "felicity").length,
  };
  const tabs: Array<{ value: ShopSystemCategoryFilter; label: string }> = [
    { value: "all", label: "All Products" },
    { value: "sms", label: "SMS System" },
    { value: "felicity", label: "Felicity System" },
  ];

  return (
    <section className="sticky top-16 z-40 border-y border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:top-20 sm:px-8" aria-label="Filter by system">
      <div className="mx-auto max-w-[1200px] overflow-x-auto">
        <div className="flex min-w-max gap-2 py-3" role="group" aria-label="Product system categories">
          {tabs.map((tab) => {
            const isActive = category === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setCategory(tab.value)}
                aria-pressed={isActive}
                className={`shrink-0 rounded-sm border px-4 py-2.5 font-montserrat text-xs font-bold transition-colors sm:px-5 ${
                  isActive
                    ? "border-[#0A2540] bg-[#0A2540] text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-secondary hover:text-primary"
                }`}
              >
                {tab.label} ({counts[tab.value]})
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Catalog({
  application,
  brand,
  powerSize,
  systemCategory,
  setApplication,
  setBrand,
  setPowerSize,
  setSystemCategory,
  onProductClick,
}: {
  application: string;
  brand: string;
  powerSize: string;
  systemCategory: ShopSystemCategoryFilter;
  setApplication: (value: string) => void;
  setBrand: (value: string) => void;
  setPowerSize: (value: string) => void;
  setSystemCategory: (value: ShopSystemCategoryFilter) => void;
  onProductClick: (product: SolarProduct) => void;
}) {
  const visibleProducts = useMemo(
    () => interleaveProductsBySystem(shopProducts).filter((product) =>
      (systemCategory === "all" || getProductSystemCategory(product) === systemCategory) &&
      (application === "All" || product.application === application) &&
      (brand === "All" || product.brand === brand) &&
      (powerSize === "All" || product.powerSize === powerSize)
    ),
    [application, brand, powerSize, systemCategory]
  );
  const clearFilters = () => {
    setApplication("All");
    setBrand("All");
    setPowerSize("All");
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <Hero />

      {/* Moved from Hero - now above Filters + Products */}
      <section className="bg-white px-4 pb-2 pt-10 sm:px-8" aria-label="Choose your power system">
        <div className="mx-auto max-w-[1200px]">
          <p className="font-montserrat text-xs font-bold uppercase tracking-[0.2em] text-[#D97706]">
            — Complete hybrid packages
          </p>
          <h1 className="mt-4 font-montserrat text-[32px] font-extrabold uppercase leading-[1.08] tracking-tight text-[#0A2540] md:text-[48px]">
            <span className="block">Choose your</span>
            <span className="block">power system</span>
          </h1>
          <p className="mt-5 max-w-[650px] font-poppins text-base leading-7 text-slate-600">
            Each package is a complete hybrid system with installation included. Filter by application,
            brand or power size, then open a system to compare its configurations and prices.
          </p>
        </div>
      </section>

      <SystemCategoryTabs category={systemCategory} setCategory={setSystemCategory} />

      <section className="bg-white px-4 py-10" aria-label="Shop filters and featured products">
        <div className="mx-auto grid max-w-[1200px] gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-center">
          <ProductFilters
            application={application}
            brand={brand}
            powerSize={powerSize}
            setApplication={setApplication}
            setBrand={setBrand}
            setPowerSize={setPowerSize}
            onClearFilters={clearFilters}
          />
          <FeaturedImageSlider onProductClick={onProductClick} />
        </div>
      </section>
      {/* <Recommender /> */}
      <section id="products" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-14 md:py-20">
        <div className="mt-8">
          {visibleProducts.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
              <p className="font-montserrat text-base font-semibold text-slate-800">
                No systems match your filters
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-3 text-sm font-semibold text-[#D97706] underline-offset-2 hover:underline"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.slug}
                  product={product}
                  onProductClick={() => onProductClick(product)}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

function ProductDetail({ product }: { product: SolarProduct }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const cameFromShop = Boolean(state && typeof state === "object" && "fromShop" in state && state.fromShop);
  const requestedConfigurationId =
    state && typeof state === "object" && "configurationId" in state &&
      typeof state.configurationId === "string"
      ? state.configurationId
      : null;
  const [selectedConfiguration, setSelectedConfiguration] = useState<string | null>(() =>
    product.configurations.some((option) => option.id === requestedConfigurationId)
      ? requestedConfigurationId
      : product.configurations[0]?.id ?? null
  );
  const configuration = product.configurations.find((option) => option.id === selectedConfiguration) ?? product.configurations[0];
  const isWithoutSolar = selectedConfiguration === null && product.withoutSolarPrice !== undefined;
  const selectedPrice = isWithoutSolar ? product.withoutSolarPrice ?? product.price : configuration?.price ?? product.price;
  const priceLabel = selectedPrice === null ? "Price on request" : formatPrice(selectedPrice);
  const whatsappMessage = `Hi Embrace Technologies, I would like to order ${product.name}${isWithoutSolar ? " without solar" : ` with the ${configuration?.solar} solar configuration`} at ${priceLabel}.`;

  return (
    <main className="min-h-screen bg-slate-50 pb-20 pt-24">
      <div className="mx-auto max-w-6xl px-4">
        <button
          type="button"
          onClick={() => {
            if (cameFromShop) {
              navigate(-1);
            } else {
              navigate("/shop");
            }
          }}
          className="mt-5 inline-flex items-center gap-2 font-montserrat text-xs font-bold uppercase tracking-[0.16em] text-slate-600 hover:text-secondary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </button>

        {/* Kept for screen readers and search engines, not shown on screen */}
        <h1 className="sr-only">{product.name}</h1>

        {/* Image + description side by side */}
        <div className="mt-6 grid items-start gap-8 lg:grid-cols-2">
          <div className="relative aspect-[3/4] max-h-[560px] w-full overflow-hidden rounded-sm bg-slate-100 shadow-sm ring-1 ring-slate-200">
            <img
              src={product.image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-2xl"
            />
            <img src={product.image} alt={product.name} className="relative h-full w-full object-contain" />
          </div>

          <aside className="rounded-sm border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="font-montserrat text-xs uppercase tracking-[0.18em] text-slate-500">Selected configuration price</p>
                <p className="mt-1 font-anton text-2xl text-primary sm:text-3xl">{priceLabel}</p>
              </div>
              <Check className="h-6 w-6 shrink-0 text-secondary" />
            </div>

            <div className="mt-4">
              <h2 className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-slate-900">Package Includes</h2>
              <p className="mt-2 font-poppins text-xs leading-5 text-slate-600">
                {product.powerSize.replace("KW", "kVA")} hybrid inverter, {configuration?.battery ?? product.systemStorage ?? "battery storage"}
                {!isWithoutSolar && configuration && `, ${configuration.panels && configuration.panelBrand
                  ? `${configuration.panels} ${configuration.panelBrand} PV modules`
                  : `${configuration.solar} solar PV modules`}`}
                , mounting accessories, system protection, cabling, earthing kit, and professional installation.
                {product.systemStorageAlternative && ` ${product.systemStorageAlternative}.`}
              </p>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <h2 className="font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-slate-900">System Specs</h2>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 font-poppins text-xs leading-5 text-slate-600">
                <div><dt className="font-semibold text-slate-900">Storage capacity</dt><dd>{isWithoutSolar ? product.systemStorage : configuration?.storage ?? product.systemStorage}</dd></div>
                <div><dt className="font-semibold text-slate-900">Inverter Cap</dt><dd>{product.powerSize.replace("KW", "kVA")} Hybrid</dd></div>
                <div><dt className="font-semibold text-slate-900">Solar cap</dt><dd>{isWithoutSolar ? "No solar modules" : configuration?.solar}</dd></div>
                {/* <div className="col-span-2"><dt className="font-semibold text-slate-900">Load</dt><dd>Pumping machine, washing machine, fridge/freezer, lights, fan, TV, etc.</dd></div> */}
              </dl>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => window.open(`https://wa.me/2349110152566?text=${encodeURIComponent(whatsappMessage)}`, "_blank", "noopener,noreferrer")}
                className="inline-flex flex-1 items-center justify-center rounded-sm bg-primary px-5 py-3 font-montserrat text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-secondary hover:text-primary"
              >
                Buy Now - {priceLabel}
              </button>
            </div>
          </aside>
        </div>

        {/* Configuration list, unchanged, now full width at the bottom */}
        <section className="mt-10">
          <h2 className="font-montserrat text-sm font-bold uppercase tracking-[0.14em] text-slate-900">CHOOSE YOUR SOLAR CONFIGURATION</h2>
          <div className="mt-4 flex flex-col gap-3">
            {product.configurations.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setSelectedConfiguration(option.id)}
                aria-pressed={selectedConfiguration === option.id}
                className={`flex flex-col gap-2 rounded-sm border p-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${selectedConfiguration === option.id
                  ? "border-secondary bg-orange-50 ring-2 ring-secondary/20"
                  : "border-slate-200 bg-white hover:border-secondary"
                  }`}
              >
                <span className="font-montserrat text-sm font-semibold text-slate-800">
                  {option.solar} Solar + {option.battery}
                  {option.panels && option.panelBrand ? ` - ${option.panels} ${option.panelBrand}` : ""}
                </span>
                <span className="shrink-0 font-montserrat text-sm font-bold text-primary">
                  {option.price === null ? "Price on request" : formatPrice(option.price)}
                </span>
              </button>
            ))}
            {product.withoutSolarPrice !== undefined && (
              <label className={`flex cursor-pointer items-center gap-3 rounded-sm border p-4 transition ${isWithoutSolar ? "border-secondary bg-orange-50 ring-2 ring-secondary/20" : "border-slate-200 bg-white hover:border-secondary"}`}>
                <input
                  type="checkbox"
                  checked={isWithoutSolar}
                  onChange={(event) => setSelectedConfiguration(event.target.checked ? null : product.configurations[0]?.id ?? null)}
                  className="h-4 w-4 accent-orange-500"
                />
                <span className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <span className="font-montserrat text-sm font-semibold text-slate-800">Without Solar</span>
                  <span className="font-montserrat text-sm font-bold text-primary">{formatPrice(product.withoutSolarPrice)}</span>
                </span>
              </label>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export function Shop({ restoreScroll = false }: { restoreScroll?: boolean }) {
  const { slug } = useParams();
  const product = getShopProduct(slug);
  const [application, setApplication] = useState("All");
  const [brand, setBrand] = useState("All");
  const [powerSize, setPowerSize] = useState("All");
  const [systemCategory, setSystemCategory] = useState<ShopSystemCategoryFilter>(getSavedSystemCategoryFilter);
  const [restoreSnapshot, setRestoreSnapshot] = useState<ShopRestoreSnapshot | null>(null);

  useEffect(() => {
    sessionStorage.setItem(SHOP_SYSTEM_FILTER_KEY, systemCategory);
  }, [systemCategory]);

  useLayoutEffect(() => {
    if (!restoreScroll || !pendingShopRestore) return;
    const snapshot = pendingShopRestore;
    pendingShopRestore = null;
    setApplication(snapshot.application);
    setBrand(snapshot.brand);
    setPowerSize(snapshot.powerSize);
    setSystemCategory(snapshot.systemCategory);
    setRestoreSnapshot(snapshot);
  }, [restoreScroll]);

  useLayoutEffect(() => {
    if (!restoreSnapshot) return;
    window.scrollTo({ top: restoreSnapshot.scrollY, left: 0, behavior: "auto" });
  }, [restoreSnapshot]);

  const saveProductPosition = (clickedProduct: SolarProduct) => {
    pendingShopRestore = {
      productId: getProductCardId(clickedProduct),
      scrollY: window.scrollY,
      application,
      brand,
      powerSize,
      systemCategory,
    };
  };

  return slug && product
    ? <ProductDetail key={product.slug} product={product} />
    : (
      <Catalog
        application={application}
        brand={brand}
        powerSize={powerSize}
        systemCategory={systemCategory}
        setApplication={setApplication}
        setBrand={setBrand}
        setPowerSize={setPowerSize}
        setSystemCategory={setSystemCategory}
        onProductClick={saveProductPosition}
      />
    );
}