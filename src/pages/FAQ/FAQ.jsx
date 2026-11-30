import React, { useEffect, useMemo, useState } from "react";
import SEO from "../../components/SEO";
import { optimizeCloudinaryUrl } from "../../utils/cloudinary";
import {
  buildFaqItems,
  fetchFaqDbSummary,
  filterFaqItems,
  getCachedFaqDbSummary,
  getFaqCategoryCounts,
} from "./Actions/faqActions";
import { FAQ_CATEGORY_IDS } from "./types/faqTypes";
import FaqHero from "./components/FaqHero";
import FaqCategoriesBar from "./components/FaqCategoriesBar";
import FaqAccordionList from "./components/FaqAccordionList";
import FaqContactCta from "./components/FaqContactCta";

export default function FAQ() {
  const [dbSummary, setDbSummary] = useState(() => getCachedFaqDbSummary());
  const [isSyncingDb, setIsSyncingDb] = useState(!getCachedFaqDbSummary());
  const [activeCategory, setActiveCategory] = useState(FAQ_CATEGORY_IDS.ALL);
  const [searchQuery, setSearchQuery] = useState("");

  const allFaqs = useMemo(() => buildFaqItems(dbSummary), [dbSummary]);
  const categoryCounts = useMemo(
    () => getFaqCategoryCounts(allFaqs),
    [allFaqs]
  );

  const visibleFaqs = useMemo(
    () => filterFaqItems(allFaqs, activeCategory, searchQuery),
    [allFaqs, activeCategory, searchQuery]
  );

  const [openItemId, setOpenItemId] = useState(() => allFaqs[0]?.id || null);

  useEffect(() => {
    let active = true;
    const syncCatalog = async () => {
      const freshSummary = await fetchFaqDbSummary();
      if (active && freshSummary) {
        setDbSummary(freshSummary);
      }
      if (active) setIsSyncingDb(false);
    };
    syncCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Si el elemento abierto ya no está en el filtro actual, abre el primero visible
  useEffect(() => {
    if (
      visibleFaqs.length > 0 &&
      !visibleFaqs.some((item) => item.id === openItemId)
    ) {
      setOpenItemId(visibleFaqs[0].id);
    }
  }, [visibleFaqs, openItemId]);

  const seoFaqData = useMemo(
    () => allFaqs.map((item) => ({ question: item.q, answer: item.a })),
    [allFaqs]
  );

  const handleToggleItem = (id) => {
    setOpenItemId((prev) => (prev === id ? null : id));
  };

  const handleResetFilters = () => {
    setActiveCategory(FAQ_CATEGORY_IDS.ALL);
    setSearchQuery("");
  };

  return (
    <>
      <SEO
        title="Preguntas Frecuentes (FAQ) | Equipos, Negocio, Instalación y Garantías"
        description="Resuelve todas tus dudas sobre purificadoras de agua, máquinas vending 24/7, inversión inicial, retorno estimado, tiempos de entrega, mantenimiento y garantías Darmax Agua."
        keywords="preguntas frecuentes darmax agua, cuanto cuesta una purificadora de agua, maquina vending de agua precios, requisitos para poner una purificadora, osmosis inversa purificadora, mantenimiento vending agua, garantia darmax"
        image="/img/og-image.png"
        breadcrumbs={[
          { name: "Inicio", url: "/" },
          { name: "Preguntas Frecuentes", url: "/faq" },
        ]}
        faqData={seoFaqData}
      />

      <main className="min-h-screen bg-[#fbfbfd] text-[#031638] selection:bg-[#1DB3BA] selection:text-white font-montserrat not-italic">
        <FaqHero
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          totalMatches={visibleFaqs.length}
          isSyncingDb={isSyncingDb}
        />

        {/* Sección principal de categorías y acordeón con fondo suave Darmax */}
        <section className="relative py-10 sm:py-14 bg-[#f8fafc] overflow-hidden font-montserrat not-italic">
          <div className="absolute inset-0 z-0 pointer-events-none">
            <img
              src={optimizeCloudinaryUrl(
                "https://res.cloudinary.com/dunrpwsfq/image/upload/v1789529491/fondo_3_l5khnn.png",
                1920
              )}
              alt="Fondo Preguntas Frecuentes Darmax"
              className="w-full h-full object-cover object-center opacity-85"
            />
            <div
              className="absolute -top-px inset-x-0 h-14 sm:h-20 bg-gradient-to-b from-[#fbfbfd] via-[#fbfbfd]/75 to-transparent"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-px inset-x-0 h-14 sm:h-20 bg-gradient-to-b from-transparent via-white/75 to-white"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-10">
            <FaqCategoriesBar
              activeCategory={activeCategory}
              onSelectCategory={setActiveCategory}
              counts={categoryCounts}
            />

            <FaqAccordionList
              items={visibleFaqs}
              openItemId={openItemId}
              onToggleItem={handleToggleItem}
              onResetFilters={handleResetFilters}
            />
          </div>
        </section>

        <FaqContactCta />
      </main>
    </>
  );
}
