import type { DishCategory } from "@/types/homepage";
import { getCategoryImage } from "./categoryImages";

/**
 * Photo of the actual dish, matched from its name ("Polvo à Lagareiro" → polvo-lagareiro.jpg).
 * Photos come from Wikimedia Commons; see public/images/dishes/CREDITS.md.
 * Rules are checked in order, so specific names come before generic ones.
 */
const DISH_IMAGE_RULES: [RegExp, string[]][] = [
  [/francesinha/, ["francesinha", "francesinha-2", "francesinha-3"]],
  // Sushi & Japanese
  [/omakase|nigiri/, ["nigiri"]],
  [/sashimi/, ["sashimi"]],
  [/uramaki/, ["uramaki"]],
  [/temaki/, ["temaki"]],
  [/hosomaki/, ["hosomaki"]],
  [/gyoza/, ["gyoza"]],
  [/sushi|combinado|tokusen/, ["sushi-platter", "sushi-platter-2", "sushi-platter-3"]],
  // Pizza
  [/diavola/, ["pizza-diavola"]],
  [/burrata/, ["pizza-burrata"]],
  [/quatro queijos|4 queijos/, ["pizza-4queijos"]],
  [/marinara/, ["pizza-marinara"]],
  [/prosciutto|presunto e rucula/, ["pizza-prosciutto"]],
  [/pepperoni/, ["pizza-pepperoni"]],
  [/margherita|margarita|verace|pizza/, ["pizza-margherita", "pizza-margherita-2"]],
  // Burgers (before "frango"/"bacon" in other dishes)
  [/smash/, ["smash-burger"]],
  [
    /(burger|hamburguer).*(cogumel|vegetarian|veggie)|(cogumel|vegetarian|veggie).*(burger|hamburguer)/,
    ["veggie-burger"],
  ],
  [
    /(burger|hamburguer).*(frango|chicken)|(frango|chicken).*(burger|hamburguer)/,
    ["chicken-burger"],
  ],
  [/(burger|hamburguer).*bacon|bacon.*(burger|hamburguer)/, ["burger-bacon"]],
  [/burger|hamburguer/, ["burger-classic"]],
  // Bacalhau
  [/ze do pipo/, ["bacalhau-ze-pipo"]],
  [/bacalhau com natas/, ["bacalhau-natas"]],
  [/pasteis de bacalhau|pastel de bacalhau|bolinhos de bacalhau/, ["pasteis-bacalhau"]],
  [/bacalhau/, ["bacalhau-bras", "bacalhau-bras-2"]],
  // Polvo
  [/lagareiro/, ["polvo-lagareiro"]],
  [/arroz de polvo/, ["arroz-polvo"]],
  [/polvo/, ["polvo-grelhado"]],
  // Fish & seafood
  [/arroz de marisco/, ["arroz-marisco"]],
  [/cataplana/, ["cataplana"]],
  [/choco/, ["choco-frito"]],
  [/ostra/, ["ostras"]],
  [/ameijoa/, ["ameijoas"]],
  [/mariscada/, ["mariscada"]],
  [/gamba|camarao/, ["gambas-alho"]],
  [/lula/, ["lulas-grelhadas"]],
  [/sardinha/, ["sardinhas", "sardinhas-2"]],
  [/caldeirada/, ["caldeirada"]],
  [/sopa de cacao/, ["sopa-cacao"]],
  [/pescada/, ["pescada"]],
  [/espada/, ["espada-banana"]],
  [/lapa/, ["lapas"]],
  [/robalo|dourada|peixe grelhado/, ["robalo"]],
  // Meat
  [/cozido das furnas/, ["cozido-furnas"]],
  [/cozido/, ["cozido"]],
  [/tripas/, ["tripas"]],
  [/picanha/, ["picanha"]],
  [/leitao/, ["leitao"]],
  [/vitela/, ["vitela-assada"]],
  [/bife na pedra/, ["bife-pedra"]],
  [/posta/, ["posta-mirandesa"]],
  [/bife/, ["bife-portuguesa"]],
  [/espetada/, ["espetada"]],
  [/alcatra/, ["alcatra"]],
  [/migas/, ["migas"]],
  [/frango|piri/, ["frango-piri"]],
  [/porco preto|secretos|plumas/, ["porco-preto"]],
  [/porco a alentejana|carne de porco/, ["porco-alentejana"]],
  [/chanfana|ensopado/, ["chanfana"]],
  [/sarrabulho/, ["sarrabulho"]],
  [/rojoes/, ["rojoes"]],
  [/alheira/, ["alheira"]],
  [/arroz de pato/, ["arroz-pato"]],
  [/feijoada/, ["feijoada"]],
  // Petiscos & sandes
  [/bifana/, ["bifana"]],
  [/prego/, ["prego"]],
  [/pernil/, ["sandes-pernil"]],
  [/bolo do caco/, ["bolo-caco"]],
  [/queijo da serra|queijo serra/, ["queijo-serra"]],
  [/presunto|fumeiro/, ["presunto"]],
  [/pasteis de chaves|pastel de chaves/, ["pastel-chaves"]],
  // Soups & traditional
  [/acorda/, ["acorda"]],
  [/caldo verde/, ["caldo-verde"]],
  [/degustacao|freestyle/, ["degustacao"]],
  // Desserts
  [/pasteis de nata|pastel de nata/, ["pastel-nata", "pastel-nata-2"]],
  [/tentugal/, ["tentugal"]],
  [/travesseiro/, ["travesseiros"]],
  [/queijada/, ["queijadas", "queijadas-2"]],
  [/pudim/, ["pudim"]],
  [/sericaia/, ["sericaia"]],
  [/ovos moles/, ["ovos-moles"]],
  [/bola(s)? de berlim/, ["bola-berlim"]],
  [/arroz doce/, ["arroz-doce"]],
  [/toucinho do ceu/, ["toucinho-ceu"]],
  [/pao de lo/, ["pao-de-lo"]],
  [/rabanada/, ["rabanadas"]],
  [/requeijao/, ["requeijao"]],
];

function normalize(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i++) h = (h * 31 + value.charCodeAt(i)) >>> 0;
  return h;
}

/** Photo file key for a dish name, or null when no rule matches. */
export function matchDishImage(name: string, seed = name): string | null {
  const text = normalize(name);
  for (const [pattern, files] of DISH_IMAGE_RULES) {
    if (pattern.test(text)) return files[hash(seed) % files.length];
  }
  return null;
}

/** Image for a dish: its own photo when known, otherwise a photo of its category. */
export function getDishImage(dish: { name: string; category: DishCategory; id?: string }): string {
  const file = matchDishImage(dish.name, dish.id ?? dish.name);
  return file
    ? `/images/dishes/${file}.jpg`
    : getCategoryImage(dish.category, dish.id ?? dish.name);
}
