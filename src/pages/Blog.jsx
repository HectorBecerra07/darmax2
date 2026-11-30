import React, { useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import axios from "axios";
import Swal from "sweetalert2";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalendarIcon,
  MagnifyingGlassIcon,
  SparklesIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { optimizeCloudinaryUrl } from "../utils/cloudinary";

const ease = [0.22, 0.61, 0.36, 1];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.1 },
  transition: { duration: 0.6, delay, ease },
});

const formatPostDate = (dateValue, compact = false) => {
  if (!dateValue) return "";
  return new Date(dateValue).toLocaleDateString(
    "es-MX",
    compact
      ? { day: "2-digit", month: "2-digit" }
      : { day: "2-digit", month: "short", year: "numeric" }
  );
};

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const API_URL = import.meta.env.VITE_API_URL || "";
        const response = await axios.get(`${API_URL}/api/blog`);
        setPosts((response.data || []).filter((p) => p.published));
      } catch (error) {
        console.error("Error fetching blog posts:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(posts.map((p) => p.category).filter(Boolean))
    );
    return ["Todos", ...unique];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCategory === "Todos" || post.category === selectedCategory;
      const matchesQuery =
        !q ||
        post.title?.toLowerCase().includes(q) ||
        post.excerpt?.toLowerCase().includes(q) ||
        post.category?.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [posts, selectedCategory, searchQuery]);

  const showFeatured =
    !loading &&
    selectedCategory === "Todos" &&
    searchQuery.trim() === "" &&
    filteredPosts.length > 1;

  const featuredPost = showFeatured ? filteredPosts[0] : null;
  const gridPosts = showFeatured ? filteredPosts.slice(1) : filteredPosts;

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email) return;

    setSubscribing(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));

      Swal.fire({
        title: "¡Suscripción Exitosa!",
        text: "Pronto recibirás nuestras guías exclusivas en tu correo.",
        icon: "success",
        confirmButtonColor: "#288EB9",
        customClass: {
          popup: "rounded-[2rem]",
          confirmButton:
            "rounded-full font-bold uppercase text-xs tracking-widest px-8 py-3.5",
        },
      });
      setEmail("");
    } catch (error) {
      Swal.fire("Error", "No pudimos procesar tu suscripción.", "error");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fbfbfd] text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
      <Helmet>
        <title>Blog para Emprendedores | Darmax Agua</title>
        <meta
          name="description"
          content="Aprende cómo iniciar tu negocio de agua purificada, consejos de mantenimiento, rentabilidad de máquinas vending y tecnología de ósmosis inversa."
        />
        <meta
          name="keywords"
          content="blog emprendimiento, negocio agua, vending productos limpieza, purificadoras de agua consejos"
        />
      </Helmet>

      {/* SECTION 1: HERO LUMINOSO DARMAX */}
      <section className="relative pt-24 pb-10 sm:pt-28 sm:pb-12 overflow-hidden bg-white font-montserrat not-italic">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="/img/fondo-nosotros-hero.webp"
            alt="Fondo Conocimiento Darmax Agua"
            className="w-full h-full object-cover object-center opacity-95"
          />
          <div
            className="absolute -bottom-px inset-x-0 h-16 sm:h-24 bg-gradient-to-b from-transparent via-[#fbfbfd]/75 to-[#fbfbfd]"
            aria-hidden="true"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease }}
            className="text-center max-w-4xl mx-auto"
          >
            <span className="font-montserrat not-italic text-[#168387] font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-3 block">
              Conocimiento Darmax
            </span>

            <h1 className="font-montserrat not-italic text-3xl sm:text-5xl md:text-[52px] font-bold tracking-tight leading-[1.16] mb-4 text-[#031638]">
              Guías y Consejos para{" "}
              <span className="bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] bg-clip-text text-transparent inline-block pb-2 -mb-2">
                Tu Próximo Negocio
              </span>
            </h1>

            <p className="text-slate-600 font-montserrat not-italic text-base sm:text-lg md:text-xl font-normal leading-relaxed max-w-2xl mx-auto">
              Explora nuestros artículos expertos sobre purificación, vending y estrategias de emprendimiento rentable.
            </p>
          </motion.div>

          {/* Barra ligera de búsqueda y categorías cuando existen artículos */}
          {!loading && posts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease }}
              className="mt-8 sm:mt-10 max-w-4xl mx-auto rounded-[1.75rem] sm:rounded-full bg-white/90 border border-[#c4eef5] backdrop-blur-md p-2.5 sm:px-4 sm:py-2.5 shadow-[0_8px_28px_rgba(40,142,185,0.08)] flex flex-col sm:flex-row items-center justify-between gap-3"
            >
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer ${
                        active
                          ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                          : "bg-[#F0FCFF]/80 text-[#031638] border border-[#cde5f1] hover:border-[#288EB9] hover:text-[#288EB9]"
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-60 shrink-0">
                <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar artículo..."
                  className="w-full pl-9 pr-4 py-2 rounded-full bg-[#F0FCFF]/70 border border-[#cde5f1] text-xs font-semibold text-[#031638] placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 transition-all"
                />
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* SECTION 2: ARTÍCULO DESTACADO + FEED + NEWSLETTER */}
      <section className="pb-20 pt-4 sm:pt-6">
        <div className="max-w-7xl mx-auto px-5 sm:px-10">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-[1.75rem] h-[430px] animate-pulse border border-[#c4eef5]/60 shadow-sm"
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <motion.div
              {...fadeUp(0)}
              className="py-16 px-6 max-w-xl mx-auto text-center rounded-[2rem] bg-white border border-[#c4eef5] shadow-[0_12px_35px_rgba(40,142,185,0.08)]"
            >
              <div className="w-16 h-16 rounded-full bg-[#E0F8F9] text-[#288EB9] flex items-center justify-center mx-auto mb-5">
                <BookOpenIcon className="w-8 h-8 stroke-[1.8]" />
              </div>
              <h2 className="font-montserrat not-italic text-xl sm:text-2xl font-bold text-[#031638] tracking-tight">
                Aún no hay publicaciones
              </h2>
              <p className="font-montserrat not-italic text-slate-600 text-sm sm:text-base mt-2 font-normal leading-relaxed">
                Estamos preparando contenido de valor sobre purificación y emprendimiento automatizado. ¡Vuelve pronto!
              </p>
            </motion.div>
          ) : filteredPosts.length === 0 ? (
            <div className="py-16 px-6 max-w-xl mx-auto text-center rounded-[2rem] bg-white border border-[#c4eef5] shadow-sm">
              <p className="text-slate-600 font-semibold text-base sm:text-lg">
                No encontramos artículos con ese filtro.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("Todos");
                  setSearchQuery("");
                }}
                className="mt-5 px-7 py-3 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white rounded-full font-bold text-xs uppercase tracking-wider shadow-md cursor-pointer"
              >
                Ver todos los artículos
              </button>
            </div>
          ) : (
            <div className="space-y-10 sm:space-y-12">
              {/* Artículo Destacado */}
              {featuredPost && (
                <motion.article
                  {...fadeUp(0)}
                  className="group grid lg:grid-cols-12 rounded-[2rem] bg-white border border-[#c4eef5] overflow-hidden shadow-[0_12px_36px_rgba(40,142,185,0.10)] hover:shadow-[0_18px_45px_rgba(40,142,185,0.16)] hover:border-[#288EB9]/60 transition-all duration-300"
                >
                  <Link
                    to={`/blog/${featuredPost.slug}`}
                    className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[340px] overflow-hidden bg-[#F0FCFF]"
                  >
                    <img
                      src={
                        optimizeCloudinaryUrl(featuredPost.image, 1100) ||
                        "/img/placeholder-blog.jpg"
                      }
                      alt={featuredPost.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute top-4 left-4 flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#bce024] text-slate-900 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                        <SparklesIcon className="w-3 h-3" />
                        Destacado
                      </span>
                      {featuredPost.category && (
                        <span className="px-3 py-1 rounded-full bg-white/95 backdrop-blur-md text-[#288EB9] border border-[#c4eef5] text-[10px] font-bold uppercase tracking-widest shadow-sm">
                          {featuredPost.category}
                        </span>
                      )}
                    </div>
                  </Link>

                  <div className="lg:col-span-6 p-6 sm:p-9 lg:p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                      <span className="flex items-center gap-1.5">
                        <CalendarIcon className="w-4 h-4 text-[#288EB9]" />
                        {formatPostDate(featuredPost.createdAt)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <UserIcon className="w-4 h-4 text-[#288EB9]" />
                        {featuredPost.author?.split(" ")[0] || "Darmax"}
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-[#031638] tracking-tight leading-snug mb-3 group-hover:text-[#288EB9] transition-colors">
                      <Link to={`/blog/${featuredPost.slug}`}>
                        {featuredPost.title}
                      </Link>
                    </h2>

                    <p className="text-slate-600 text-sm sm:text-base leading-relaxed line-clamp-3 mb-6 font-normal">
                      {featuredPost.excerpt}
                    </p>

                    <div>
                      <Link
                        to={`/blog/${featuredPost.slug}`}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-[0_8px_22px_rgba(40,142,185,0.25)] hover:brightness-105 transition-all group/link"
                      >
                        <span>Leer Artículo Completo</span>
                        <ArrowRightIcon className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              )}

              {/* Grid de Artículos */}
              {gridPosts.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
                  {gridPosts.map((post, idx) => (
                    <motion.article
                      key={post.id}
                      {...fadeUp(idx * 0.05)}
                      className="group bg-white rounded-[1.75rem] p-4 sm:p-5 border-[0.5px] border-slate-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_14px_34px_rgba(40,142,185,0.16)] hover:border-[#288EB9]/45 hover:-translate-y-1.5 transition-all duration-300 flex flex-col h-full"
                    >
                      <div className="flex flex-row sm:flex-col h-full gap-4 sm:gap-0">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="block relative w-2/5 sm:w-full aspect-[4/5] sm:aspect-[16/10] rounded-2xl overflow-hidden shrink-0 bg-[#F0FCFF] sm:mb-4"
                        >
                          <img
                            src={
                              optimizeCloudinaryUrl(post.image, 800) ||
                              "/img/placeholder-blog.jpg"
                            }
                            alt={post.title}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                          {post.category && (
                            <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3">
                              <span className="px-3 py-1 bg-white/95 backdrop-blur-md text-[#288EB9] border border-[#c4eef5] text-[9px] sm:text-[10px] font-bold uppercase tracking-widest rounded-full shadow-sm">
                                {post.category}
                              </span>
                            </div>
                          )}
                        </Link>

                        <div className="flex-1 flex flex-col justify-center sm:justify-start">
                          <div className="flex items-center gap-3 text-[10px] sm:text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                            <span className="flex items-center gap-1.5">
                              <CalendarIcon className="w-3.5 h-3.5 text-[#288EB9]" />
                              <span className="hidden sm:inline">
                                {formatPostDate(post.createdAt)}
                              </span>
                              <span className="inline sm:hidden">
                                {formatPostDate(post.createdAt, true)}
                              </span>
                            </span>
                            <span className="flex items-center gap-1.5">
                              <UserIcon className="w-3.5 h-3.5 text-[#288EB9]" />
                              {post.author?.split(" ")[0] || "Darmax"}
                            </span>
                          </div>

                          <h2 className="font-montserrat not-italic text-sm sm:text-lg font-bold text-[#031638] leading-snug mb-2 group-hover:text-[#288EB9] transition-colors line-clamp-2">
                            <Link to={`/blog/${post.slug}`}>{post.title}</Link>
                          </h2>

                          <p className="text-slate-600 font-montserrat not-italic text-xs sm:text-[13.5px] leading-relaxed mb-4 line-clamp-2 sm:line-clamp-3 font-normal">
                            {post.excerpt}
                          </p>

                          <div className="mt-auto pt-3 border-t border-slate-100">
                            <Link
                              to={`/blog/${post.slug}`}
                              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#288EB9] group/link hover:text-[#031638] transition-colors"
                            >
                              <span>
                                Leer{" "}
                                <span className="hidden sm:inline">Artículo</span>
                              </span>
                              <ArrowRightIcon className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: NEWSLETTER CTA */}
          <motion.div
            {...fadeUp(0.08)}
            className="mt-16 sm:mt-24 p-8 sm:p-14 md:p-16 rounded-[2.5rem] sm:rounded-[3rem] bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] relative overflow-hidden text-center shadow-[0_18px_45px_rgba(40,142,185,0.28)]"
          >
            <div className="pointer-events-none absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] [background-size:20px_20px]" />

            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="font-montserrat not-italic text-cyan-100 font-bold tracking-[0.2em] sm:tracking-[0.25em] text-xs sm:text-sm uppercase mb-2.5 block">
                Comunidad Darmax
              </span>
              <h3 className="font-montserrat not-italic text-2xl sm:text-4xl md:text-[42px] font-bold text-white tracking-tight leading-tight mb-3 sm:mb-4">
                ¿Quieres recibir{" "}
                <span className="text-cyan-100 inline-block pb-1 -mb-1">
                  guías exclusivas?
                </span>
              </h3>
              <p className="text-white/95 font-montserrat not-italic text-sm sm:text-base md:text-lg leading-relaxed mb-8 max-w-xl mx-auto font-normal">
                Únete a nuestra comunidad de emprendedores y recibe consejos prácticos directamente en tu correo.
              </p>

              <form
                onSubmit={handleSubscribe}
                className="flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Tu correo electrónico"
                  className="flex-1 px-6 py-3.5 rounded-full bg-white/95 border border-white text-[#031638] placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-white/60 transition-all font-montserrat not-italic text-sm font-medium shadow-md"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  className={`px-7 py-3.5 bg-[#031638] hover:bg-[#022447] text-white font-montserrat not-italic font-bold uppercase text-xs tracking-wider rounded-full shadow-lg transition-all active:scale-95 cursor-pointer shrink-0 ${
                    subscribing ? "opacity-60 cursor-not-allowed" : ""
                  }`}
                >
                  {subscribing ? "Suscribiendo..." : "Suscribirme"}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
