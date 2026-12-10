import restaurantImage from "../assets/images/restaurante.jpg";
import chefImage from "../assets/images/chef.jpg";
import arepasImage from "../assets/images/arepas.jpg";
import asadoImage from "../assets/images/asado.jpg";
import bandejaPaisaImage from "../assets/images/bandeja-paisa.jpg";
import cevicheImage from "../assets/images/ceviche.jpg";
import feijoadaImage from "../assets/images/feijoada.jpg";
import tacosImage from "../assets/images/tacos.jpg";
import brasilComboImage from "../assets/images/brasil_combo.jpg";
import combo1Image from "../assets/images/combo1.jpg";
import combo2Image from "../assets/images/combo2.jpg";
import combo3Image from "../assets/images/combo3.jpg";
import combo4Image from "../assets/images/combo4.jpg";
import combo5Image from "../assets/images/combo5.jpg";

const localDishImages = {
  "arepas.jpg": arepasImage,
  "asado.jpg": asadoImage,
  "bandeja-paisa.jpg": bandejaPaisaImage,
  "ceviche.jpg": cevicheImage,
  "feijoada.jpg": feijoadaImage,
  "tacos.jpg": tacosImage,
  "brasil_combo.jpg": brasilComboImage,
  "chef.jpg": chefImage,
  "combo1.jpg": combo1Image,
  "combo2.jpg": combo2Image,
  "combo3.jpg": combo3Image,
  "combo4.jpg": combo4Image,
  "combo5.jpg": combo5Image,
};

export const COMBO_IMAGE_PRODUCTS = [
  { name: "Combo Brasileño", image: "brasil_combo.jpg" },
  { name: "Combo 1", image: "combo1.jpg" },
  { name: "Combo 2", image: "combo2.jpg" },
  { name: "Combo 3", image: "combo3.jpg" },
  { name: "Combo 4", image: "combo4.jpg" },
  { name: "Combo 5", image: "combo5.jpg" },
];

export const DISH_IMAGE_OPTIONS = [
  { name: "Arepas", image: "arepas.jpg" },
  { name: "Asado", image: "asado.jpg" },
  { name: "Bandeja paisa", image: "bandeja-paisa.jpg" },
  { name: "Ceviche", image: "ceviche.jpg" },
  { name: "Feijoada", image: "feijoada.jpg" },
  { name: "Tacos", image: "tacos.jpg" },
  ...COMBO_IMAGE_PRODUCTS.map((combo) => ({
    name: combo.name,
    image: combo.image,
  })),
];

export const priceFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function getDishImage(dish) {
  const imageUrl = dish.imagen_url?.trim();
  if (imageUrl && /^https?:\/\//i.test(imageUrl)) return imageUrl;

  const imageName = imageUrl?.replace(/\\/g, "/").split("/").pop()?.toLowerCase();
  return localDishImages[imageName] || restaurantImage;
}
