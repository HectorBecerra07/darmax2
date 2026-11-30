import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";
import { FAQ_CATEGORIES } from "../types/faqTypes";

const CATEGORY_LABEL_MAP = FAQ_CATEGORIES.reduce((acc, cat) => {
  acc[cat.id] = cat.label;
  return acc;
}, {});

export default function FaqAccordionList({
  items,
  openItemId,
  onToggleItem,
  onResetFilters,
}) {
  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto py-14 px-6 text-center rounded-[2rem] bg-white border border-[#c4eef5] shadow-sm font-montserrat not-italic">
        <div className="w-14 h-14 rounded-full bg-[#E0F8F9] text-[#288EB9] flex items-center justify-center mx-auto mb-4">
          <QuestionMarkCircleIcon className="w-7 h-7 stroke-[1.8]" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-[#031638]">
          No encontramos coincidencias
        </h2>
        <p className="text-slate-600 text-xs sm:text-sm mt-2">
          Prueba buscando con otra palabra clave o explora todas las categorías.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-5 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white text-xs font-bold uppercase tracking-wider shadow-md cursor-pointer"
        >
          Ver todas las preguntas
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-3.5 sm:space-y-4 font-montserrat not-italic">
      {items.map((item) => {
        const isOpen = openItemId === item.id;
        const categoryLabel = CATEGORY_LABEL_MAP[item.categoryId] || "General";

        return (
          <div
            key={item.id}
            className={`rounded-[1.5rem] sm:rounded-[1.75rem] bg-white border transition-all duration-300 overflow-hidden ${
              isOpen
                ? "border-[#288EB9]/60 shadow-[0_12px_32px_rgba(40,142,185,0.14)]"
                : "border-slate-200/85 shadow-[0_4px_16px_rgba(0,0,0,0.04)] hover:border-[#288EB9]/45"
            }`}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => onToggleItem(item.id)}
              className="w-full px-5 py-4 sm:px-7 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F0FCFF] border border-[#cde5f1] text-[#168387] text-[10px] font-bold uppercase tracking-wider">
                    {categoryLabel}
                  </span>
                  {item.isLiveDb && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#bce024]/90 text-slate-900 text-[10px] font-bold uppercase tracking-wider">
                      Catálogo vigente
                    </span>
                  )}
                </div>

                <h3
                  className={`text-sm sm:text-base md:text-lg font-bold tracking-tight leading-snug transition-colors ${
                    isOpen ? "text-[#288EB9]" : "text-[#031638]"
                  }`}
                >
                  {item.q}
                </h3>
              </div>

              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
                  isOpen
                    ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white rotate-180 shadow-sm"
                    : "bg-[#E0F8F9] text-[#288EB9]"
                }`}
              >
                <ChevronDownIcon className="w-4 h-4 sm:w-5 sm:h-5 stroke-[2.2]" />
              </div>
            </button>

            <motion.div
              initial={false}
              animate={
                isOpen
                  ? { height: "auto", opacity: 1 }
                  : { height: 0, opacity: 0 }
              }
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              aria-hidden={!isOpen}
              className="overflow-hidden"
            >
              <div className="px-5 pb-5 sm:px-7 sm:pb-6 pt-1 border-t border-slate-100">
                <p className="text-slate-600 text-xs sm:text-sm md:text-[15px] leading-relaxed font-normal pt-3">
                  {item.a}
                </p>

                {item.action && (
                  <div className="mt-4">
                    <Link
                      to={item.action.to}
                      tabIndex={isOpen ? 0 : -1}
                      className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#288EB9] hover:text-[#031638] transition-colors group"
                    >
                      <span>{item.action.label}</span>
                      <ArrowRightIcon className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
