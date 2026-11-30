import React from "react";
import {
  BeakerIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  WrenchScrewdriverIcon,
} from "@heroicons/react/24/outline";
import { FAQ_CATEGORIES, FAQ_CATEGORY_IDS } from "../types/faqTypes";

const CATEGORY_ICONS = {
  [FAQ_CATEGORY_IDS.ALL]: Squares2X2Icon,
  [FAQ_CATEGORY_IDS.EQUIPOS]: BeakerIcon,
  [FAQ_CATEGORY_IDS.NEGOCIO]: ChartBarIcon,
  [FAQ_CATEGORY_IDS.INSTALACION]: WrenchScrewdriverIcon,
  [FAQ_CATEGORY_IDS.MANTENIMIENTO]: SparklesIcon,
  [FAQ_CATEGORY_IDS.GARANTIAS]: ShieldCheckIcon,
};

export default function FaqCategoriesBar({
  activeCategory,
  onSelectCategory,
  counts,
}) {
  const activeMeta = FAQ_CATEGORIES.find((c) => c.id === activeCategory);

  const renderPill = (id, label, count) => {
    const Icon = CATEGORY_ICONS[id] || Squares2X2Icon;
    const isActive = activeCategory === id;

    return (
      <button
        key={id}
        type="button"
        onClick={() => onSelectCategory(id)}
        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold tracking-wide transition-all duration-300 cursor-pointer ${
          isActive
            ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-[0_8px_20px_rgba(40,142,185,0.25)] scale-[1.02]"
            : "bg-white text-[#031638] border border-[#c4eef5] hover:border-[#288EB9] hover:text-[#288EB9] shadow-2xs"
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 ${
            isActive ? "text-cyan-100" : "text-[#288EB9]"
          }`}
        />
        <span>{label}</span>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
            isActive
              ? "bg-white/20 text-white"
              : "bg-[#F0FCFF] text-[#168387]"
          }`}
        >
          {count ?? 0}
        </span>
      </button>
    );
  };

  return (
    <div className="mb-8 sm:mb-10 font-montserrat not-italic">
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        {renderPill(
          FAQ_CATEGORY_IDS.ALL,
          "Todas",
          counts[FAQ_CATEGORY_IDS.ALL]
        )}
        {FAQ_CATEGORIES.map((cat) =>
          renderPill(cat.id, cat.label, counts[cat.id])
        )}
      </div>

      {activeMeta && (
        <div className="mt-6 max-w-3xl mx-auto px-5 py-3.5 rounded-2xl bg-[#F0FCFF] border border-[#cde5f1] text-center">
          <p className="text-xs sm:text-sm font-semibold text-[#031638]">
            <span className="text-[#168387] font-bold uppercase tracking-wider mr-1.5">
              {activeMeta.label}:
            </span>
            <span className="text-slate-600 font-normal">
              {activeMeta.description}
            </span>
          </p>
        </div>
      )}
    </div>
  );
}
