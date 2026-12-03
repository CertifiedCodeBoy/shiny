import type { FaqItem, InfoSection } from '@/data/shiny/types';
import type { Dictionary } from './en';

const brandDescription =
  "SHINY est une marque contemporaine de bijoux et d'accessoires basée en Algérie. Inspirée par la beauté de la simplicité, chaque pièce est pensée pour accompagner tous les instants — du quotidien aux grandes occasions. Nous privilégions les détails soignés, des prix accessibles et une expérience d'achat chaleureuse et accueillante.";

const infoSections: InfoSection[] = [
  {
    id: 'Delivery',
    label: 'Livraison',
    icon: 'truck',
    title: 'Livraison',
    description:
      "Nous livrons dans les 58 wilayas d'Algérie. Le montant final tout compris, livraison incluse, est affiché clairement sur la page de commande avant validation.",
    topic: 'Delivery',
  },
  {
    id: 'Payment',
    label: 'Paiement',
    icon: 'card',
    title: 'Paiement',
    description:
      'Les commandes sont passées directement sur le site. Notre équipe vous confirmera les options de paiement disponibles après réception de votre commande.',
    topic: 'Payment',
  },
  {
    id: 'Returns',
    label: 'Retours',
    icon: 'refresh',
    title: 'Retours',
    description:
      "Si quelque chose ne convient pas, contactez-nous après la livraison afin que nous puissions vous aider. Merci de conserver l'article non porté et dans son emballage d'origine.",
    topic: 'Returns',
  },
  {
    id: 'FAQ',
    label: 'FAQ',
    icon: 'help',
    title: 'Questions fréquentes',
    description: brandDescription,
    topic: 'FAQ',
  },
  {
    id: 'Terms & Conditions',
    label: 'Conditions générales',
    icon: 'file',
    title: 'Conditions générales',
    description:
      "En passant commande auprès de SHINY, vous acceptez nos conditions de vente. Les prix sont affichés en dinars algériens (DA). Les couleurs des produits peuvent varier légèrement d'un écran à l'autre.",
    topic: 'Terms & Conditions',
  },
  {
    id: 'Privacy Policy',
    label: 'Confidentialité',
    icon: 'file',
    title: 'Politique de confidentialité',
    description:
      "Nous collectons uniquement les informations nécessaires au traitement de votre commande et à l'amélioration de votre expérience. Nous ne vendons jamais vos données personnelles.",
    topic: 'Privacy Policy',
  },
  {
    id: 'Contact Us',
    label: 'Contact',
    icon: 'chat',
    title: 'Contactez-nous',
    description:
      "Nos coordonnées seront publiées ici dès qu'elles seront vérifiées. En attendant, vous pouvez nous joindre via les réseaux sociaux liés à notre profil.",
    topic: 'Contact Us',
  },
];

const faqs: FaqItem[] = [
  {
    topic: 'Delivery',
    question: 'Où livrez-vous ?',
    answer:
      "Nous livrons dans les 58 wilayas d'Algérie. Vous choisissez votre wilaya lors de la commande et le montant final tout compris est affiché avant validation.",
  },
  {
    topic: 'Delivery',
    question: 'Quels sont les délais de livraison ?',
    answer:
      'Les délais de préparation et de livraison varient selon la wilaya. Notre équipe vous contactera après votre commande pour confirmer les détails.',
  },
  {
    topic: 'Payment',
    question: 'Comment payer ?',
    answer:
      'Les commandes sont passées directement sur le site. Notre équipe vous confirmera les options de paiement disponibles après réception de votre commande.',
  },
  {
    topic: 'Returns',
    question: 'Puis-je retourner un article ?',
    answer:
      "Si quelque chose ne convient pas, contactez-nous après la livraison. Les articles doivent être non portés et dans leur emballage d'origine.",
  },
  {
    topic: 'FAQ',
    question: 'Comment entretenir mes bijoux ?',
    answer:
      "Éloignez vos bijoux de l'eau, du parfum et des produits chimiques agressifs. Rangez-les séparément et polissez-les délicatement avec un chiffon doux.",
  },
  {
    topic: 'FAQ',
    question: 'Les pièces sont-elles hypoallergéniques ?',
    answer:
      'Les informations sur les matières sont indiquées sur chaque fiche produit. Si votre peau est très sensible, vérifiez les matières avant de commander.',
  },
];

export const fr: Dictionary = {
  meta: {
    homeTitle: 'SHINY | Bijoux & accessoires en Algérie',
    homeDescription:
      "Découvrez les bijoux SHINY — bagues, colliers, bracelets et boucles d'oreilles livrés dans les 58 wilayas d'Algérie.",
    collectionsTitle: 'La collection',
    collectionsDescription: 'Parcourez toutes les pièces SHINY.',
    cartTitle: 'Panier',
    checkoutTitle: 'Commande',
    confirmationTitle: 'Confirmation de commande',
    collectionFallbackTitle: 'Collection',
    collectionFallbackDescription: 'Découvrez la collection SHINY.',
    productFallbackTitle: 'Produit',
    productFallbackDescription: 'Bijoux SHINY.',
  },
  nav: {
    breadcrumb: "Fil d'Ariane",
    home: 'Accueil',
    catalog: 'Catalogue',
    about: 'À propos',
    delivery: 'Livraison',
    information: 'Informations',
    shopByCategory: 'Acheter par catégorie',
    clientCare: 'Service client',
    mobileNavigation: 'Navigation mobile',
    primaryNavigation: 'Navigation principale',
    openMenu: 'Ouvrir le menu',
    closeNavigation: 'Fermer la navigation',
    homeAria: 'Accueil SHINY',
    searchJewellery: 'Rechercher un bijou',
    shoppingBag: 'Panier',
    items: 'articles',
  },
  hero: {
    eyebrow: 'SHINY — Ça brille sur vous',
    titleLine1: 'Des bijoux qui',
    titleLine2: 'parlent de vous',
    description:
      "Découvrez bagues, colliers, bracelets et boucles d'oreilles pensés pour accompagner chaque instant — sélectionnés avec soin et livrés partout en Algérie.",
    shopNow: 'Acheter',
    discover: 'Découvrir SHINY',
    visitStore: 'Visitez le store',
    imageAlt: 'Femme souriante portant des bijoux dorés',
  },
  home: {
    aboutEyebrow: 'À propos de SHINY',
    aboutTitle: 'Des bijoux pour les moments du quotidien',
    aboutBody: brandDescription,
    brandTagline: 'Ça brille sur vous.',
    exploreCollection: 'Explorer la collection',
    deliveryTitle: 'Livraison nationale',
    deliveryText:
      "Nous livrons dans les 58 wilayas d'Algérie. Choisissez votre wilaya lors de la commande et découvrez un total clair, tout compris, avant de valider.",
    selectionTitle: 'Une sélection réfléchie',
    selectionText:
      'Chaque pièce est choisie pour sa finition, son confort et sa polyvalence. Les détails et les matières sont indiqués clairement sur chaque page produit.',
    simpleTitle: 'Un achat simple',
    simpleText:
      'Parcourez librement, ajoutez vos pièces au panier et commandez sans compte. Aucun compte requis.',
    othersCta: 'Et bien plus encore',
  },
  editorial: {
    eyebrow: 'La sélection SHINY',
    title: 'À porter chaque jour',
    aria: 'Bijoux SHINY',
  },
  catalog: {
    all: 'Tout',
    pieces: 'pièces',
    sortBy: 'Trier par',
    featured: 'Sélection',
    priceAsc: 'Prix croissant',
    priceDesc: 'Prix décroissant',
    name: 'Nom',
    noPieces: 'Aucune pièce disponible pour le moment. Explorez',
    allJewellery: 'tous les bijoux',
    descriptionFallback:
      'Découvrez des pièces soignées, pensées pour être portées chaque jour.',
    descriptions: {
      All: 'Découvrez la collection SHINY — des tons dorés sculpturaux, des perles lumineuses et des pièces discrètement expressives, pensées pour être portées chaque jour.',
      Rings:
        'Des anneaux sculpturaux et des pierres serties à la main, à superposer, à assortir et à porter au quotidien.',
      Necklaces:
        'Des chaînes fines, des pendentifs étudiés et des perles lumineuses. À superposer, à porter seuls ou à personnaliser.',
      Bracelets:
        'Des chaînes structurées, des joncs délicats et des rangs de perles. La touche finale qui réunit chaque look.',
      Earrings:
        "Des créoles sculpturales et des pendantes aux tons précieux pour encadrer le visage d'un éclat chaleureux et discret.",
      Autres: 'Des pièces à découvrir au-delà de nos catégories habituelles.',
    } as Record<string, string>,
  },
  product: {
    metal: 'Métal',
    size: 'Taille',
    inStock: 'En stock — prêt à être préparé pour la livraison.',
    unavailable: 'Actuellement indisponible dans cette combinaison.',
    addToCart: 'Ajouter au panier',
    includedInSet: 'Inclus dans ce coffret',
    bundleQuantity: 'Quantité',
    bundleNote: 'Ce coffret est vendu comme un seul produit.',
    quantity: 'quantité de',
    decreaseQuantity: 'Diminuer la quantité de',
    increaseQuantity: 'Augmenter la quantité de',
    deliveryNotice:
      "Livraison dans les 58 wilayas d'Algérie. Le total tout compris est affiché lors de la commande.",
    details: 'Détails du produit',
    materials: 'Matières',
    deliveryInfo: 'Informations de livraison',
    deliveryInfoText:
      "Nous livrons dans les 58 wilayas d'Algérie. Choisissez votre wilaya lors de la commande pour voir le total tout compris avant de valider.",
    returns: 'Retours',
    returnsText:
      "Si quelque chose ne convient pas, contactez-nous après la livraison. Les articles doivent être non portés et dans leur emballage d'origine.",
    youMayLike: 'Vous aimerez aussi',
    completeLook: 'Complétez le look',
    soldOut: 'Épuisé',
    detailView: 'vue détaillée',
    galleryImage: 'image',
    previousProducts: 'Produits précédents',
    nextProducts: 'Produits suivants',
  },
  cart: {
    title: 'Panier',
    deliveryBanner: "Livraison disponible dans les 58 wilayas d'Algérie",
    emptyTitle: 'Votre panier est vide',
    emptyBody:
      'Découvrez des pièces soignées, pensées pour être portées chaque jour.',
    continueShopping: 'Continuer mes achats',
    total: 'Total',
    allInclusive: 'Tout compris, livraison incluse.',
    viewCart: 'Voir le panier',
    checkout: 'Commander',
    items: 'Articles',
    orderSummary: 'Récapitulatif',
    subtotal: 'Sous-total',
    emptyCartTitle: 'Votre panier est vide.',
    emptyCartBody:
      'Explorez la collection et trouvez la pièce qui vous ressemble.',
    continueShoppingLower: 'Continuer mes achats',
    totalInclusive: 'Total tout compris, livraison dans votre wilaya incluse.',
    closeAria: 'Fermer le panier',
    decrease: 'Diminuer la quantité de',
    increase: 'Augmenter la quantité de',
    remove: 'Retirer',
  },
  checkout: {
    title: 'Commande',
    intro:
      'Aucun compte nécessaire. Saisissez vos informations de livraison et vérifiez le total tout compris avant de valider votre commande.',
    fullName: 'Nom complet',
    phone: 'Numéro de téléphone',
    email: 'E-mail (facultatif)',
    wilaya: 'Wilaya',
    selectWilaya: 'Sélectionnez votre wilaya',
    commune: 'Commune',
    address: 'Adresse de livraison',
    notes: 'Notes de commande (facultatif)',
    placeOrder: 'Passer la commande',
    placing: 'Commande en cours…',
    backToCart: 'Retour au panier',
    orderSummary: 'Récapitulatif',
    pieces: 'pièces',
    delivery: 'Livraison',
    totalAllInclusive: 'Total (tout compris)',
    finalAmount:
      'Il s’agit du montant final de votre commande, livraison dans votre wilaya incluse.',
    cartEmptyTitle: 'Votre panier est vide',
    cartEmptyBody: 'Ajoutez une pièce à votre panier avant de passer commande.',
    exploreCollection: 'Explorer la collection',
    errors: {
      checkFields: 'Veuillez vérifier les champs signalés et réessayer.',
      name: 'Veuillez saisir votre nom complet.',
      nameLong: 'Le nom est trop long.',
      phone:
        'Saisissez un numéro de téléphone algérien valide (ex. 0550 00 00 00).',
      email: 'Saisissez un e-mail valide.',
      wilaya: 'Veuillez choisir votre wilaya.',
      commune: 'Veuillez saisir votre commune.',
      address: 'Veuillez saisir votre adresse de livraison.',
      cartEmpty: 'Votre panier est vide.',
      cartUnreadable:
        'Votre panier n’a pas pu être lu. Veuillez actualiser et réessayer.',
      cartInvalid:
        'Votre panier est invalide. Veuillez actualiser et réessayer.',
      productUnavailable: 'Un produit de votre panier n’est plus disponible.',
      variantUnavailable: '{product} n’est plus disponible dans cette option.',
      stockLeft:
        'Il ne reste que {stock} exemplaire(s) de {product} dans cette option.',
      orderFailed:
        'Nous n’avons pas pu passer votre commande. Veuillez réessayer.',
    },
  },
  search: {
    title: 'Recherche',
    placeholder: 'Rechercher bagues, colliers, boucles…',
    aria: 'Rechercher des produits',
    results: 'résultats',
    browse: 'Parcourir les pièces',
    noResults: 'Aucune pièce ne correspond à « {query} ». Essayez autre chose.',
    close: 'Fermer la fenêtre',
  },
  footer: {
    tagline: 'Ça brille sur vous.',
    description:
      'Bijoux et accessoires contemporains, sélectionnés pour être portés chaque jour.',
    rights: 'Tous droits réservés.',
    deliveryNote: "Livraison disponible dans les 58 wilayas d'Algérie.",
    titles: {
      Catalog: 'Catalogue',
      Information: 'Informations',
      Shopping: 'Achat',
    } as Record<string, string>,
    labels: {
      'All jewellery': 'Tous les bijoux',
      'About Us': 'À propos',
      Delivery: 'Livraison',
      'Terms & Conditions': 'Conditions générales',
      'Privacy Policy': 'Confidentialité',
      'Payment & FAQ': 'Paiement & FAQ',
      'Your cart': 'Votre panier',
      Checkout: 'Commander',
      'Contact Us': 'Contact',
    } as Record<string, string>,
  },
  info: {
    sections: infoSections,
    faqs,
  },
  language: {
    label: 'Langue',
    fr: 'Français',
    en: 'Anglais',
    ar: 'العربية',
    switchTo: 'Changer de langue',
  },
  order: {
    thankYou: 'Merci, {name}',
    received:
      'Votre commande a bien été reçue. Notre équipe vous contactera au {phone} pour confirmer les détails.',
    reference: 'Référence de commande',
    summary: 'Récapitulatif de commande',
    total: 'Total (tout compris)',
    deliveryDetails: 'Détails de livraison',
    next: 'Et maintenant ?',
    nextText:
      'Nous confirmerons votre commande et les options de paiement disponibles. Aucun paiement n’a été effectué sur ce site.',
    continueShopping: 'Continuer mes achats',
  },
};
