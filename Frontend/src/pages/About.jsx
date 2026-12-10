import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../services/api";
import restaurantImage from "../assets/images/restaurante.jpg";
import missionImage from "../assets/images/mision.jpg";
import visionImage from "../assets/images/vision.jpg";
import { getDishImage, priceFormatter } from "../services/catalog";

const referenceDishes = [
  {
    id: "ref-arepas",
    nombre: "Arepas Rellenas",
    pais: "Colombia",
    categoria: "Entrada",
    precio: 14000,
    descripcion: "Arepas de maíz asadas rellenas con queso y carne desmechada.",
    imagen_url: "arepas.jpg",
  },
  {
    id: "ref-asado",
    nombre: "Asado tradicional",
    pais: "Argentina",
    categoria: "Plato fuerte",
    precio: 42000,
    descripcion: "Cortes de res a la parrilla acompañados de chimichurri artesanal.",
    imagen_url: "asado.jpg",
  },
  {
    id: "ref-bandeja-paisa",
    nombre: "Bandeja Paisa",
    pais: "Colombia",
    categoria: "Plato fuerte",
    precio: 36000,
    descripcion: "Plato típico con frijoles, arroz, chicharrón, chorizo, huevo, aguacate y arepa.",
    imagen_url: "bandeja-paisa.jpg",
  },
  {
    id: "ref-feijoada",
    nombre: "Feijoada",
    pais: "Brasil",
    categoria: "Plato fuerte",
    precio: 34000,
    descripcion: "Estofado tradicional de frijoles negros con carnes y arroz.",
    imagen_url: "feijoada.jpg",
  },
  {
    id: "ref-ceviche",
    nombre: "Ceviche Clásico",
    pais: "Perú",
    categoria: "Entrada",
    precio: 29000,
    descripcion: "Pescado fresco marinado en limón con cebolla morada, ají y batata.",
    imagen_url: "ceviche.jpg",
  },
  {
    id: "ref-tacos",
    nombre: "Tacos al Pastor",
    pais: "México",
    categoria: "Plato fuerte",
    precio: 24000,
    descripcion: "Tortillas de maíz con carne adobada, piña, cilantro y cebolla.",
    imagen_url: "tacos.jpg",
  },
];

const values = [
  {
    title: "Identidad",
    description:
      "Honramos las recetas, los ingredientes y las costumbres que hacen única a cada región.",
  },
  {
    title: "Calidad",
    description:
      "Cuidamos cada detalle de la experiencia, desde la selección de los ingredientes hasta la presentación.",
  },
  {
    title: "Diversidad",
    description:
      "Celebramos la riqueza de Latinoamérica y la variedad de sabores que conviven en nuestra cultura.",
  },
  {
    title: "Cercanía",
    description:
      "Queremos que cada visita se sienta cálida, familiar y hecha para compartir.",
  },
];

export default function About() {
  const [dishes, setDishes] = useState([]);
  const [loadingDishes, setLoadingDishes] = useState(true);
  const [dishError, setDishError] = useState("");
  const [usingReferenceCatalog, setUsingReferenceCatalog] = useState(false);

  useEffect(() => {
    let isMounted = true;

    apiRequest("/platos")
      .then((catalog) => {
        if (isMounted) {
          if (catalog.length > 0) {
            setDishes(catalog);
          } else {
            setDishes(referenceDishes);
            setUsingReferenceCatalog(true);
          }
        }
      })
      .catch(() => {
        if (isMounted) {
          setDishError("No fue posible cargar los platos. Intenta nuevamente más tarde.");
        }
      })
      .finally(() => {
        if (isMounted) setLoadingDishes(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="bg-amber-50">
      <section className="bg-red-950 text-amber-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-amber-400">
              Nuestra esencia
            </p>
            <h1 className="text-4xl font-extrabold leading-tight text-amber-100 sm:text-5xl">
              ¿Quiénes Somos?
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-amber-50/85">
              Somos Latinoamericanos: un espacio para descubrir y compartir la diversidad
              gastronómica de nuestro continente. Cada plato es una invitación a acercarnos a sus
              tradiciones, sus ingredientes y las historias que se reúnen alrededor de la mesa.
            </p>
            <Link
              to="/contacto"
              className="mt-8 inline-flex rounded-lg bg-amber-500 px-5 py-3 font-bold text-stone-950 transition hover:bg-amber-400"
            >
              Conócenos y contáctanos
            </Link>
          </div>
          <img
            src={restaurantImage}
            alt="Espacio de Latinoamericanos preparado para compartir una comida"
            className="h-64 w-full rounded-2xl object-cover shadow-2xl sm:h-80 lg:h-[26rem]"
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-800">
            Nuestra historia
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-red-950 sm:text-4xl">
            Una mesa, muchas culturas
          </h2>
          <p className="mt-5 text-base leading-relaxed text-stone-700 sm:text-lg">
            Latinoamérica está llena de sabores distintos y de formas especiales de reunirse. Nuestra
            propuesta nace del deseo de acercar esa variedad en un mismo lugar: desde recetas
            tradicionales hasta preparaciones inspiradas en la cocina cotidiana de nuestros países.
            Queremos que cada persona encuentre algo familiar y, al mismo tiempo, descubra algo nuevo.
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-800">
                Sabores para compartir
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-red-950 sm:text-4xl">
                Algunos platos de nuestro menú
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-relaxed text-stone-600">
              Los platos, imágenes y precios se consultan desde nuestro catálogo.
            </p>
            <Link
              to="/catalogo"
              className="inline-flex shrink-0 rounded-lg bg-red-900 px-4 py-2.5 text-sm font-bold text-amber-100 transition hover:bg-red-800"
            >
              Ver catálogo y comprar
            </Link>
          </div>

          {loadingDishes && (
            <p className="mt-8 text-center text-stone-600" role="status">
              Cargando platos...
            </p>
          )}

          {dishError && (
            <p
              className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-center text-red-800"
              role="alert"
            >
              {dishError}
            </p>
          )}

          {usingReferenceCatalog && !loadingDishes && !dishError && (
            <p
              className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
              role="note"
            >
              La base de datos no tiene platos activos todavía. Mostramos los platos y precios de
              referencia del proyecto; al cargar el catálogo real, se actualizarán automáticamente.
            </p>
          )}

          {!loadingDishes && !dishError && dishes.length > 0 && (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {dishes.map((dish) => (
                <article
                  key={dish.id}
                  className="overflow-hidden rounded-2xl border border-amber-200 bg-amber-50 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <img
                    src={getDishImage(dish)}
                    alt={dish.nombre}
                    className="h-52 w-full object-cover"
                    loading="lazy"
                  />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-bold text-red-950">{dish.nombre}</h3>
                        <p className="mt-1 text-sm text-stone-600">
                          {dish.pais} · {dish.categoria}
                        </p>
                      </div>
                      <p className="shrink-0 rounded-full bg-red-950 px-3 py-1.5 text-sm font-bold text-amber-300">
                        {priceFormatter.format(Number(dish.precio))}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-stone-700">
                      {dish.descripcion}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-14 sm:px-6 md:grid-cols-2 lg:px-8">
        <article className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
          <img
            src={missionImage}
            alt="Nuestra misión"
            className="h-52 w-full object-cover"
            loading="lazy"
          />
          <div className="p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Lo que nos mueve
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-red-950">Nuestra misión</h2>
            <p className="mt-3 leading-relaxed text-stone-700">
              Compartir la riqueza gastronómica latinoamericana mediante una experiencia cercana,
              accesible y llena de sabor, valorando el origen de cada receta y el gusto de disfrutarla
              en compañía.
            </p>
          </div>
        </article>

        <article className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-sm">
          <img
            src={visionImage}
            alt="Nuestra visión"
            className="h-52 w-full object-cover"
            loading="lazy"
          />
          <div className="p-6 sm:p-8">
            <p className="text-sm font-bold uppercase tracking-widest text-amber-700">
              Hacia dónde vamos
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-red-950">Nuestra visión</h2>
            <p className="mt-3 leading-relaxed text-stone-700">
              Ser un referente de encuentro y descubrimiento de la cocina latinoamericana,
              construyendo una comunidad que valore nuestras tradiciones y quiera explorar nuevos
              sabores.
            </p>
          </div>
        </article>
      </section>

      <section className="bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-red-800">
              Lo que nos representa
            </p>
            <h2 className="mt-3 text-3xl font-extrabold text-red-950 sm:text-4xl">
              Nuestros valores
            </h2>
          </div>
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value, index) => (
              <article
                key={value.title}
                className="rounded-2xl border border-amber-200 bg-amber-50 p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-red-950 text-sm font-extrabold text-amber-300">
                  0{index + 1}
                </span>
                <h3 className="mt-4 text-xl font-bold text-red-950">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8 lg:py-16">
        <h2 className="text-2xl font-extrabold text-red-950 sm:text-3xl">
          La mejor parte de la cocina es compartirla
        </h2>
        <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-stone-700">
          Te invitamos a recorrer nuestros sabores y a escribirnos si quieres conocer más sobre
          Latinoamericanos.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/"
            className="rounded-lg bg-red-900 px-5 py-3 font-bold text-amber-100 transition hover:bg-red-800"
          >
            Explorar sabores
          </Link>
          <Link
            to="/contacto"
            className="rounded-lg border border-red-900 px-5 py-3 font-bold text-red-900 transition hover:bg-red-50"
          >
            Ir a contacto
          </Link>
        </div>
      </section>
    </main>
  );
}