import React, { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  MessageCircle,
  Target,
  Timer,
  Video,
} from "lucide-react";

const DAYS_OF_WEEK = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DURATION_OPTIONS = [15, 30, 45, 60];

const TOPIC_OPTIONS = [
  {
    value: "Demo Virtual",
    title: "Demo Virtual",
    subtitle: "Ver equipo operando en vivo",
    duration: 30,
    icon: Video,
  },
  {
    value: "Sesión Estrategia",
    title: "Sesión Estrategia",
    subtitle: "Mi plan de negocio y retorno",
    duration: 45,
    icon: BarChart3,
  },
  {
    value: "Consulta Rápida",
    title: "Consulta Rápida",
    subtitle: "Resolver dudas puntuales",
    duration: 15,
    icon: MessageCircle,
  },
];

const inputClass =
  "w-full bg-[#F0FCFF]/55 border border-[#cde5f1] rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#031638] placeholder:text-slate-400 focus:bg-white focus:border-[#288EB9] focus:ring-2 focus:ring-[#288EB9]/20 outline-none transition-all font-montserrat not-italic";

const labelClass =
  "flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase text-[#168387] tracking-widest font-montserrat not-italic";

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [topic, setTopic] = useState("Demo Virtual");
  const [topicOpen, setTopicOpen] = useState(false);
  const topicDropdownRef = useRef(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState("");
  const [duration, setDuration] = useState(30);
  const [email, setEmail] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [meetingLink, setMeetingLink] = useState("");

  const timeZone = "America/Mexico_City";
  const [bookedTimes, setBookedTimes] = useState([]);
  const [fetchingBookedTimes, setFetchingBookedTimes] = useState(false);

  const selectedTopic = useMemo(
    () => TOPIC_OPTIONS.find((opt) => opt.value === topic) || TOPIC_OPTIONS[0],
    [topic]
  );

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (topicDropdownRef.current && !topicDropdownRef.current.contains(e.target)) {
        setTopicOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setTopicOpen(false);
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const formatDateToYYYYMMDD = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  useEffect(() => {
    const fetchBookedTimes = async () => {
      setFetchingBookedTimes(true);
      setError("");
      try {
        const formattedDate = formatDateToYYYYMMDD(selectedDate);
        const res = await fetch(`/api/zoom/meetings?date=${formattedDate}`);

        if (!res.ok) {
          const text = await res.text();
          throw new Error(
            `Error ${res.status}: ${text || "Respuesta no válida del servidor"}`
          );
        }

        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error(
            "El servidor no devolvió un JSON válido. Verifica que el backend esté corriendo."
          );
        }

        const data = await res.json();
        const times = data.map((meeting) => {
          const date = new Date(meeting.startTime);
          return date.toLocaleTimeString("en-GB", {
            timeZone,
            hour: "2-digit",
            minute: "2-digit",
          });
        });
        setBookedTimes(times);
      } catch (e) {
        console.error("Error fetching booked times:", e);
        setError(
          "No se pudieron cargar los horarios. Asegúrate de que el servidor esté activo."
        );
      } finally {
        setFetchingBookedTimes(false);
      }
    };
    fetchBookedTimes();
  }, [selectedDate]);

  const handlePrevMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  const handleNextMonth = () =>
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );

  const handleDateClick = (day) => {
    const newSelectedDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    );
    setSelectedDate(newSelectedDate);
    setSelectedTimeSlot("");
    setMeetingLink("");
    setError("");
  };

  const monthYearLabel = useMemo(() => {
    const fmt = new Intl.DateTimeFormat("es-MX", {
      month: "long",
      year: "numeric",
    });
    return fmt.format(currentDate);
  }, [currentDate]);

  const selectedLabel = useMemo(() => {
    const fmt = new Intl.DateTimeFormat("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    return fmt.format(selectedDate);
  }, [selectedDate]);

  const scheduleMeeting = async () => {
    setLoading(true);
    setError("");
    if (!email || !nombre || !telefono || !selectedTimeSlot) {
      setError("Completa todos los campos y elige un horario disponible.");
      setLoading(false);
      return;
    }
    try {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const day = String(selectedDate.getDate()).padStart(2, "0");
      const start_time_local = `${year}-${month}-${day}T${selectedTimeSlot}:00`;

      const res = await fetch("/api/zoom/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          start_time_local,
          timezone: timeZone,
          duration: Number(duration),
          email,
          nombre,
          telefono,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || `Error: ${res.status}`);
      setMeetingLink(data.join_url);
    } catch (e) {
      setError(e?.message || "Error al crear cita");
    } finally {
      setLoading(false);
    }
  };

  const availableTimeSlots = useMemo(() => {
    const slots = [];
    const startHour = 10;
    const endHour = 16;
    const now = new Date(new Date().toLocaleString("en-US", { timeZone }));
    const selected = new Date(
      selectedDate.toLocaleString("en-US", { timeZone })
    );
    for (let h = startHour; h <= endHour; h++) {
      for (let m = 0; m < 60; m += duration) {
        if (h === endHour && m > 0) continue;
        const slotDate = new Date(
          selected.getFullYear(),
          selected.getMonth(),
          selected.getDate(),
          h,
          m
        );
        if (slotDate < now) continue;
        const slotStr = `${String(h).padStart(2, "0")}:${String(m).padStart(
          2,
          "0"
        )}`;
        if (!bookedTimes.includes(slotStr)) slots.push(slotStr);
      }
    }
    return slots;
  }, [selectedDate, duration, bookedTimes]);

  const calendarCells = useMemo(() => {
    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    const todayStart = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ type: "empty", key: `empty-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(year, month, day);
      const isPast = cellDate < todayStart;
      const isSelected =
        selectedDate?.getDate() === day &&
        selectedDate?.getMonth() === month &&
        selectedDate?.getFullYear() === year;
      const isToday =
        today.getDate() === day &&
        today.getMonth() === month &&
        today.getFullYear() === year;

      cells.push({
        type: "day",
        key: `day-${day}`,
        day,
        isPast,
        isSelected,
        isToday,
      });
    }
    return cells;
  }, [currentDate, selectedDate]);

  return (
    <div className="w-full max-w-5xl mx-auto font-montserrat not-italic">
      <div className="rounded-[2rem] sm:rounded-[2.5rem] bg-white/95 border border-[#c4eef5] shadow-[0_18px_50px_rgba(40,142,185,0.12)] backdrop-blur-xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* COLUMNA IZQUIERDA: SELECTOR DE FECHA */}
          <div className="lg:col-span-5 bg-[#F0FCFF]/65 border-b lg:border-b-0 lg:border-r border-[#cde5f1] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Badge de sesión */}
              <div className="flex items-center justify-between gap-2 mb-6">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#c4eef5] text-[#288EB9] text-[10px] font-bold uppercase tracking-widest shadow-2xs">
                  <Video className="w-3.5 h-3.5" />
                  Sesión Zoom 1:1
                </span>
                <span className="text-[11px] font-bold text-[#168387] uppercase tracking-wider">
                  Sin costo
                </span>
              </div>

              {/* Navegación del mes */}
              <div className="flex items-center justify-between mb-6">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  aria-label="Mes anterior"
                  className="w-9 h-9 rounded-full bg-white border border-[#c4eef5] text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9] flex items-center justify-center shadow-2xs transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="text-base sm:text-lg font-bold text-[#031638] capitalize tracking-tight">
                  {monthYearLabel}
                </h2>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  aria-label="Mes siguiente"
                  className="w-9 h-9 rounded-full bg-white border border-[#c4eef5] text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9] flex items-center justify-center shadow-2xs transition-all cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Encabezado días de semana */}
              <div className="grid grid-cols-7 gap-1.5 mb-2.5">
                {DAYS_OF_WEEK.map((day) => (
                  <div
                    key={day}
                    className="text-center text-[10px] font-bold text-[#168387] uppercase tracking-widest py-1"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Días del mes */}
              <div className="grid grid-cols-7 gap-1.5">
                {calendarCells.map((cell) => {
                  if (cell.type === "empty") {
                    return <div key={cell.key} className="aspect-square" />;
                  }

                  return (
                    <button
                      key={cell.key}
                      type="button"
                      disabled={cell.isPast}
                      onClick={() => handleDateClick(cell.day)}
                      className={`aspect-square w-full flex items-center justify-center rounded-full text-xs sm:text-sm font-bold transition-all relative ${
                        cell.isSelected
                          ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-[0_6px_16px_rgba(40,142,185,0.35)] scale-105 cursor-pointer"
                          : cell.isPast
                          ? "text-slate-300 cursor-not-allowed"
                          : "text-[#031638] hover:bg-white hover:text-[#288EB9] hover:shadow-xs cursor-pointer"
                      }`}
                    >
                      {cell.day}
                      {cell.isToday && !cell.isSelected && (
                        <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-[#288EB9]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Zona horaria */}
            <div className="mt-7 pt-5 border-t border-[#cde5f1] flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-white border border-[#c4eef5] flex items-center justify-center text-[#288EB9] shrink-0 shadow-2xs">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#168387] uppercase tracking-widest">
                  Zona Horaria
                </p>
                <p className="text-xs font-bold text-[#031638]">
                  CDMX, México (GMT-6)
                </p>
              </div>
            </div>
          </div>

          {/* COLUMNA DERECHA: HORARIOS Y DATOS */}
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 bg-white relative">
            {meetingLink ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 px-2">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-16 h-16 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white flex items-center justify-center mb-6 shadow-[0_12px_28px_rgba(40,142,185,0.3)]"
                >
                  <Check className="w-9 h-9 stroke-[2.5]" />
                </motion.div>

                <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#168387] mb-2">
                  Confirmación Exitosa
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-[#031638] tracking-tight mb-2.5">
                  ¡Tu asesoría está lista!
                </h3>
                <p className="text-sm text-slate-600 mb-7 leading-relaxed max-w-md">
                  Reservamos tu espacio para el{" "}
                  <strong className="text-[#031638] capitalize">
                    {selectedLabel}
                  </strong>{" "}
                  a las{" "}
                  <strong className="text-[#288EB9]">{selectedTimeSlot} h</strong>.
                  Enviamos el acceso a <strong className="text-[#031638]">{email}</strong>.
                </p>

                <a
                  href={meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white rounded-full font-bold text-xs uppercase tracking-wider shadow-[0_10px_28px_rgba(40,142,185,0.28)] hover:brightness-105 transition-all inline-flex items-center justify-center gap-2"
                >
                  <Video className="w-4 h-4" />
                  <span>Entrar a Sesión Zoom</span>
                </a>

                <button
                  type="button"
                  onClick={() => setMeetingLink("")}
                  className="mt-5 text-[#168387] hover:text-[#288EB9] font-bold text-xs uppercase tracking-widest transition-colors cursor-pointer"
                >
                  Agendar otra asesoría
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Encabezado fecha seleccionada */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E0F8F9] text-[#288EB9] flex items-center justify-center shrink-0">
                      <CalendarDays className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold uppercase text-[#168387] tracking-[0.2em]">
                        Fecha de Sesión
                      </span>
                      <span className="text-base sm:text-lg font-bold text-[#031638] capitalize tracking-tight">
                        {selectedLabel}
                      </span>
                    </div>
                  </div>
                  {fetchingBookedTimes && (
                    <Loader2 className="w-5 h-5 animate-spin text-[#288EB9]" />
                  )}
                </div>

                {/* Tipo de asesoría y duración */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-7 space-y-2" ref={topicDropdownRef}>
                    <label className={labelClass}>
                      <Target className="w-3.5 h-3.5 text-[#288EB9]" />
                      Tipo de asesoría
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={topicOpen}
                        onClick={() => setTopicOpen((prev) => !prev)}
                        className={`w-full flex items-center justify-between gap-2.5 bg-[#F0FCFF]/55 border rounded-xl px-3.5 py-2.5 text-left outline-none transition-all cursor-pointer font-montserrat not-italic ${
                          topicOpen
                            ? "bg-white border-[#288EB9] ring-2 ring-[#288EB9]/20"
                            : "border-[#cde5f1] hover:border-[#288EB9]/70 hover:bg-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#E0F8F9] text-[#288EB9] flex items-center justify-center shrink-0">
                            <selectedTopic.icon className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-[#031638] truncate leading-tight">
                              {selectedTopic.title}
                            </p>
                            <p className="text-[11px] font-medium text-slate-500 truncate leading-tight mt-0.5">
                              {selectedTopic.subtitle}
                            </p>
                          </div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#168387] shrink-0 transition-transform duration-200 ${
                            topicOpen ? "rotate-180 text-[#288EB9]" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {topicOpen && (
                          <motion.div
                            role="listbox"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.18 }}
                            className="absolute left-0 right-0 mt-2 bg-white border border-[#c4eef5] rounded-2xl shadow-[0_16px_40px_rgba(40,142,185,0.18)] p-1.5 space-y-1 z-30"
                          >
                            {TOPIC_OPTIONS.map((opt) => {
                              const OptIcon = opt.icon;
                              const isActive = opt.value === topic;
                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  role="option"
                                  aria-selected={isActive}
                                  onClick={() => {
                                    setTopic(opt.value);
                                    setDuration(opt.duration);
                                    setTopicOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-left transition-all cursor-pointer ${
                                    isActive
                                      ? "bg-[#E0F8F9]/90 border border-[#c4eef5]"
                                      : "hover:bg-[#F0FCFF] border border-transparent"
                                  }`}
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div
                                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                        isActive
                                          ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-xs"
                                          : "bg-[#F0FCFF] border border-[#cde5f1] text-[#288EB9]"
                                      }`}
                                    >
                                      <OptIcon className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0">
                                      <p className="text-xs sm:text-[13px] font-bold text-[#031638] truncate leading-tight">
                                        {opt.title}
                                      </p>
                                      <p className="text-[11px] font-medium text-slate-500 truncate leading-tight mt-0.5">
                                        {opt.subtitle}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                        isActive
                                          ? "bg-white text-[#288EB9]"
                                          : "bg-[#F0FCFF] text-[#168387]"
                                      }`}
                                    >
                                      {opt.duration}m
                                    </span>
                                    {isActive && (
                                      <Check className="w-3.5 h-3.5 text-[#288EB9] stroke-[2.5]" />
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="sm:col-span-5 space-y-2">
                    <label className={labelClass}>
                      <Timer className="w-3.5 h-3.5 text-[#288EB9]" />
                      Duración
                    </label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {DURATION_OPTIONS.map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setDuration(m)}
                          className={`py-2.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                            duration === m
                              ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-sm"
                              : "bg-[#F0FCFF]/80 border border-[#cde5f1] text-[#031638] hover:border-[#288EB9] hover:text-[#288EB9]"
                          }`}
                        >
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Horarios disponibles */}
                <div className="space-y-2.5">
                  <label className={labelClass}>Horarios Disponibles</label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableTimeSlots.length > 0 ? (
                      availableTimeSlots.slice(0, 9).map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTimeSlot(slot)}
                          className={`py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                            selectedTimeSlot === slot
                              ? "bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white shadow-[0_6px_16px_rgba(40,142,185,0.28)]"
                              : "bg-[#F0FCFF]/70 border border-[#cde5f1] text-[#031638] hover:bg-white hover:border-[#288EB9] hover:text-[#288EB9]"
                          }`}
                        >
                          {slot}
                        </button>
                      ))
                    ) : (
                      <p className="col-span-3 text-xs text-slate-500 text-center py-4 bg-[#F0FCFF]/50 rounded-2xl border border-dashed border-[#cde5f1]">
                        No hay horarios disponibles para esta fecha
                      </p>
                    )}
                  </div>
                </div>

                {/* Campos de contacto */}
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Tu nombre completo"
                    className={inputClass}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Correo electrónico"
                      className={inputClass}
                    />
                    <input
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="Teléfono / WhatsApp"
                      className={inputClass}
                    />
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 text-xs text-red-600 font-semibold px-3.5 py-2.5 bg-red-50 rounded-xl border border-red-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </motion.div>
                )}

                <button
                  type="button"
                  onClick={scheduleMeeting}
                  disabled={loading || !selectedTimeSlot}
                  className="w-full py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#288EB9] to-[#1DB3BA] text-white font-bold uppercase tracking-wider text-xs sm:text-sm shadow-[0_10px_28px_rgba(40,142,185,0.28)] hover:brightness-105 active:scale-[0.99] transition-all disabled:opacity-45 disabled:hover:brightness-100 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading ? "Agendando..." : "Agendar mi asesoría"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
