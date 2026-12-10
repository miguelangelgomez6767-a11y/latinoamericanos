import { useEffect, useState } from "react";
import arepasImg from "../assets/images/arepas.jpg";
import asadoImg from "../assets/images/asado.jpg";
import bandejaPaisaImg from "../assets/images/bandeja-paisa.jpg";
import brasilComboImg from "../assets/images/brasil_combo.jpg";
import cevicheImg from "../assets/images/ceviche.jpg";
import empanadasImg from "../assets/images/empanadas.jpg";
import feijoadaImg from "../assets/images/feijoada.jpg";
import galloPintoImg from "../assets/images/gallo-pinto.jpg";
import pupusasImg from "../assets/images/pupusas.jpg";
import tacosImg from "../assets/images/tacos.jpg";

const DEFAULT_SLIDES = [
  {
    id: 1,
    title: "Arepas Rellenas — Colombia",
    description:
      "Arepas de maíz asadas al punto con rellenos tradicionales llenos de sabor y calidez.",
    image: arepasImg,
  },
  {
    id: 2,
    title: "Asado Tradicional — Argentina",
    description:
      "Cortes seleccionados a la parrilla con cocción lenta y chimichurri artesanal.",
    image: asadoImg,
  },
  {
    id: 3,
    title: "Bandeja Paisa — Colombia",
    description:
      "Plato insignia con frijoles, arroz, chicharrón, chorizo, huevo, aguacate y arepa.",
    image: bandejaPaisaImg,
  },
  {
    id: 4,
    title: "Combo Brasileño — Brasil",
    description:
      "Combinación festiva de sabores tropicales y recetas clásicas de la cocina brasileña.",
    image: brasilComboImg,
  },
  {
    id: 5,
    title: "Ceviche Clásico — Perú",
    description:
      "Pescado fresco marinado en limón con cebolla morada, ají y acompañamientos típicos.",
    image: cevicheImg,
  },
  {
    id: 6,
    title: "Empanadas Criollas — Latinoamérica",
    description:
      "Masa dorada y crujiente con rellenos jugosos ideales para compartir en cualquier ocasión.",
    image: empanadasImg,
  },
  {
    id: 7,
    title: "Feijoada — Brasil",
    description:
      "Estofado tradicional de frijoles negros y carnes sazonadas servido con arroz y guarniciones.",
    image: feijoadaImg,
  },
  {
    id: 8,
    title: "Gallo Pinto — Costa Rica",
    description:
      "Clásico latinoamericano de arroz y frijoles salteados con especias y sabores caseros.",
    image: galloPintoImg,
  },
  {
    id: 9,
    title: "Pupusas Artesanales — El Salvador",
    description:
      "Tortillas gruesas de maíz a la plancha rellenas de queso, frijol o chicharrón.",
    image: pupusasImg,
  },
  {
    id: 10,
    title: "Tacos al Pastor — México",
    description:
      "Tortillas de maíz con carne adobada, piña asada, cilantro fresco y salsa de la casa.",
    image: tacosImg,
  },
];

export default function Carousel({ slides = DEFAULT_SLIDES, autoPlayMs = 5000 }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!slides.length || !autoPlayMs) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, autoPlayMs);
    return () => clearInterval(timer);
  }, [slides.length, autoPlayMs]);

  if (!slides.length) return null;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const currentSlide = slides[currentIndex];

  return (
    <section
      aria-label="Carrusel gastronómico latinoamericano"
      className="relative w-full max-w-6xl mx-auto overflow-hidden rounded-2xl shadow-2xl border border-amber-500/30 bg-stone-950"
    >
      {/* Contenedor de imagen */}
      <div className="relative h-72 sm:h-96 md:h-[480px] w-full">
        <img
          src={currentSlide.image}
          alt={currentSlide.title}
          className="h-full w-full object-cover transition-all duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/45 to-transparent" />

        {/* Título y descripción */}
        <div className="absolute bottom-12 sm:bottom-14 left-0 right-0 px-6 sm:px-12 text-white">
          <span className="inline-block mb-2 px-3 py-0.5 text-xs font-bold uppercase tracking-wider rounded-full bg-amber-500 text-stone-950">
            {currentIndex + 1} / {slides.length}
          </span>
          <h2 className="text-xl sm:text-3xl font-extrabold text-amber-300 drop-shadow">
            {currentSlide.title}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm sm:text-base text-amber-50/90">
            {currentSlide.description}
          </p>
        </div>

        {/* Botón anterior */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Imagen anterior"
          className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-stone-950/75 hover:bg-amber-500 text-white hover:text-stone-950 flex items-center justify-center transition cursor-pointer shadow-lg"
        >
          &#10094;
        </button>

        {/* Botón siguiente */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Siguiente imagen"
          className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-stone-950/75 hover:bg-amber-500 text-white hover:text-stone-950 flex items-center justify-center transition cursor-pointer shadow-lg"
        >
          &#10095;
        </button>
      </div>

      {/* Indicadores inferiores */}
      <div className="bg-stone-950 py-3 px-4 flex items-center justify-center gap-2 flex-wrap">
        {slides.map((slide, idx) => {
          const active = idx === currentIndex;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Ir a ${slide.title}`}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                active ? "w-7 bg-amber-400" : "w-2.5 bg-stone-600 hover:bg-stone-400"
              }`}
            />
          );
        })}
      </div>
    </section>
  );
}