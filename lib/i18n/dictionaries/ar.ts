import type { FaqItem, InfoSection } from '@/data/shiny/types';
import type { Dictionary } from './en';

const brandDescription =
  'SHINY علامة معاصرة للمجوهرات والإكسسوارات مقرها الجزائر. مستوحاة من جمال البساطة، صُممت كل قطعة لترافق كل لحظة — من الإطلالات اليومية إلى المناسبات الخاصة. نركّز على التفاصيل المدروسة والأسعار في المتناول وتجربة تسوق دافئة ومرحّبة.';

const infoSections: InfoSection[] = [
  {
    id: 'Delivery',
    label: 'التوصيل',
    icon: 'truck',
    title: 'التوصيل',
    description:
      'نوصل إلى جميع الولايات الـ58 في الجزائر. يظهر المبلغ النهائي الشامل، بما في ذلك التوصيل، بوضوح في صفحة الطلب قبل تأكيده.',
    topic: 'Delivery',
  },
  {
    id: 'Payment',
    label: 'الدفع',
    icon: 'card',
    title: 'الدفع',
    description:
      'تُقدَّم الطلبات مباشرة عبر الموقع. سيتواصل معك فريقنا لتأكيد خيارات الدفع المتاحة بعد استلام طلبك.',
    topic: 'Payment',
  },
  {
    id: 'Returns',
    label: 'الإرجاع',
    icon: 'refresh',
    title: 'الإرجاع',
    description:
      'إذا لم يكن المنتج مناسباً، تواصلي معنا بعد التوصيل لنساعدك. يُرجى إبقاء القطعة غير مستعملة وفي تغليفها الأصلي.',
    topic: 'Returns',
  },
  {
    id: 'FAQ',
    label: 'الأسئلة الشائعة',
    icon: 'help',
    title: 'الأسئلة الشائعة',
    description: brandDescription,
    topic: 'FAQ',
  },
  {
    id: 'Terms & Conditions',
    label: 'الشروط والأحكام',
    icon: 'file',
    title: 'الشروط والأحكام',
    description:
      'بتقديم طلب عبر SHINY فإنك توافقين على شروط البيع لدينا. تُعرض الأسعار بالدينار الجزائري (دج). قد تختلف ألوان المنتجات قليلاً من شاشة إلى أخرى.',
    topic: 'Terms & Conditions',
  },
  {
    id: 'Privacy Policy',
    label: 'سياسة الخصوصية',
    icon: 'file',
    title: 'سياسة الخصوصية',
    description:
      'نجمع فقط المعلومات اللازمة لمعالجة طلبك وتحسين تجربتك. لا نبيع بياناتك الشخصية أبداً.',
    topic: 'Privacy Policy',
  },
  {
    id: 'Contact Us',
    label: 'اتصلي بنا',
    icon: 'chat',
    title: 'اتصلي بنا',
    description:
      'ستُنشر بيانات التواصل هنا بعد التحقق منها. في هذه الأثناء، يمكنك التواصل معنا عبر قنوات التواصل الاجتماعي المرتبطة بملفنا.',
    topic: 'Contact Us',
  },
];

const faqs: FaqItem[] = [
  {
    topic: 'Delivery',
    question: 'إلى أين توصلون؟',
    answer:
      'نوصل إلى جميع الولايات الـ58 في الجزائر. تختارين ولايتك عند إتمام الطلب ويُعرض المبلغ النهائي الشامل قبل تأكيد الطلب.',
  },
  {
    topic: 'Delivery',
    question: 'كم تستغرق مدة التوصيل؟',
    answer:
      'تختلف مدة التحضير والتوصيل حسب الولاية. سيتواصل معك فريقنا بعد طلبك لتأكيد التفاصيل.',
  },
  {
    topic: 'Payment',
    question: 'كيف أدفع؟',
    answer:
      'تُقدَّم الطلبات مباشرة عبر الموقع. سيتواصل معك فريقنا لتأكيد خيارات الدفع المتاحة بعد استلام طلبك.',
  },
  {
    topic: 'Returns',
    question: 'هل يمكنني إرجاع منتج؟',
    answer:
      'إذا لم يكن المنتج مناسباً، تواصلي معنا بعد التوصيل. يجب أن تكون القطع غير مستعملة وفي تغليفها الأصلي.',
  },
  {
    topic: 'FAQ',
    question: 'كيف أعتني بمجوهراتي؟',
    answer:
      'ابعدي مجوهراتك عن الماء والعطور والمواد الكيميائية القاسية. احفظيها منفصلة وامسحيها بلطف بقطعة قماش ناعمة.',
  },
  {
    topic: 'FAQ',
    question: 'هل القطع مناسبة للبشرة الحساسة؟',
    answer:
      'تظهر معلومات المواد في صفحة كل منتج. إذا كانت بشرتك حساسة جداً، يُرجى مراجعة المواد قبل الطلب.',
  },
];

export const ar: Dictionary = {
  meta: {
    homeTitle: 'SHINY | مجوهرات وإكسسوارات في الجزائر',
    homeDescription:
      'اكتشفي مجوهرات SHINY — خواتم وقلادات وأساور وأقراط مع التوصيل إلى جميع الولايات الـ58 في الجزائر.',
    collectionsTitle: 'المجموعة',
    collectionsDescription: 'تصفحي جميع قطع SHINY.',
    cartTitle: 'سلة التسوق',
    checkoutTitle: 'إتمام الطلب',
    confirmationTitle: 'تأكيد الطلب',
    collectionFallbackTitle: 'المجموعة',
    collectionFallbackDescription: 'تصفحي مجموعة SHINY.',
    productFallbackTitle: 'المنتج',
    productFallbackDescription: 'مجوهرات SHINY.',
  },
  nav: {
    breadcrumb: 'مسار التنقل',
    home: 'الرئيسية',
    catalog: 'الكتالوج',
    about: 'من نحن',
    delivery: 'التوصيل',
    information: 'معلومات',
    shopByCategory: 'تسوقي حسب الفئة',
    clientCare: 'خدمة العملاء',
    mobileNavigation: 'التنقل عبر الهاتف',
    primaryNavigation: 'التنقل الرئيسي',
    openMenu: 'فتح القائمة',
    closeNavigation: 'إغلاق التنقل',
    homeAria: 'الصفحة الرئيسية SHINY',
    searchJewellery: 'البحث عن مجوهرات',
    shoppingBag: 'سلة التسوق',
    items: 'عناصر',
  },
  hero: {
    eyebrow: 'SHINY — يلمع عليكِ',
    titleLine1: 'مجوهرات',
    titleLine2: 'تتحدث عنكِ',
    description:
      'اكتشفي الخواتم والقلادات والأساور والأقراط المصممة لترافق كل لحظة — مختارة بعناية وموصولة إلى جميع أنحاء الجزائر.',
    shopNow: 'تسوّقي الآن',
    discover: 'اكتشفي SHINY',
    visitStore: 'تصفحي المتجر',
    imageAlt: 'امرأة مبتسمة ترتدي مجوهرات ذهبية',
  },
  home: {
    aboutEyebrow: 'عن SHINY',
    aboutTitle: 'مجوهرات للحظات كل يوم',
    aboutBody: brandDescription,
    brandTagline: 'يلمع عليكِ.',
    exploreCollection: 'استكشفي المجموعة',
    deliveryTitle: 'توصيل إلى كل الولايات',
    deliveryText:
      'نوصل إلى جميع الولايات الـ58 في الجزائر. اختاري ولايتك عند إتمام الطلب واطلعي على إجمالي واضح وشامل قبل الطلب.',
    selectionTitle: 'اختيار مدروس',
    selectionText:
      'تُختار كل قطعة حسب تشطيبها وراحتها وتعدد استخداماتها. تظهر تفاصيل المنتج والمواد بوضوح في كل صفحة.',
    simpleTitle: 'تسوق بسيط',
    simpleText:
      'تصفحي بحرية، أضيفي القطع إلى سلتك وأكملي الطلب كزائرة. لا حاجة إلى إنشاء حساب.',
    othersCta: 'والمزيد',
  },
  editorial: {
    eyebrow: 'اختيارات SHINY',
    title: 'مصممة لتُلبس كل يوم',
    aria: 'مجوهرات SHINY',
  },
  catalog: {
    all: 'الكل',
    pieces: 'قطعة',
    sortBy: 'ترتيب حسب',
    featured: 'المختارة',
    priceAsc: 'السعر: من الأقل إلى الأعلى',
    priceDesc: 'السعر: من الأعلى إلى الأقل',
    name: 'الاسم',
    noPieces: 'لا توجد قطع متاحة هنا حالياً. استكشفي',
    allJewellery: 'كل المجوهرات',
    descriptionFallback: 'اكتشفي قطعاً مدروسة صُممت لتُلبس كل يوم.',
    descriptions: {
      All: 'اكتشفي مجموعة SHINY — لمسات ذهبية نحتية ولآلئ مضيئة وقطعاً معبّرة بهدوء، مصممة لتُلبس كل يوم.',
      Rings:
        'خواتم نحتية وأحجار مرصعة يدوياً، مصممة للتكديس والتنويع والعيش اليومي.',
      Necklaces:
        'سلاسل رفيعة وقلادات مدروسة ولآلئ مضيئة. نسقيها معاً أو البسيها منفردة واجعليها تعبيرك الخاص.',
      Bracelets:
        'سلاسل ثقيلة وأساور رقيقة وصفوف من اللؤلؤ. اللمسة الأخيرة التي تجمع كل إطلالة.',
      Earrings:
        'حلقات نحتية وأقراط بألوان جواهر، مصممة لتأطير الوجه بتوهج دافئ وهادئ.',
      Autres: 'قطع لاكتشافها خارج فئاتنا المعتادة.',
    } as Record<string, string>,
  },
  product: {
    metal: 'المعدن',
    size: 'المقاس',
    inStock: 'متوفر — جاهز للتحضير للتوصيل.',
    unavailable: 'غير متوفر حالياً بهذه التركيبة.',
    addToCart: 'أضيفي إلى السلة',
    includedInSet: 'مضمن في هذه المجموعة',
    bundleQuantity: 'الكمية',
    bundleNote: 'هذه المجموعة تُباع كمنتج واحد.',
    quantity: 'كمية',
    decreaseQuantity: 'إنقاص كمية',
    increaseQuantity: 'زيادة كمية',
    deliveryNotice:
      'التوصيل إلى جميع الولايات الـ58 في الجزائر. يظهر الإجمالي الشامل عند إتمام الطلب.',
    details: 'تفاصيل المنتج',
    materials: 'المواد',
    deliveryInfo: 'معلومات التوصيل',
    deliveryInfoText:
      'نوصل إلى جميع الولايات الـ58 في الجزائر. اختاري ولايتك عند إتمام الطلب لرؤية الإجمالي الشامل قبل تأكيد الطلب.',
    returns: 'الإرجاع',
    returnsText:
      'إذا لم يكن هناك ما يناسبك، تواصلي معنا بعد التوصيل. يجب أن تكون القطع غير مستعملة وفي تغليفها الأصلي.',
    youMayLike: 'قد يعجبك أيضاً',
    completeLook: 'أكملي الإطلالة',
    soldOut: 'نفدت الكمية',
    detailView: 'عرض تفصيلي',
    galleryImage: 'صورة',
    previousProducts: 'المنتجات السابقة',
    nextProducts: 'المنتجات التالية',
  },
  cart: {
    title: 'سلة التسوق',
    deliveryBanner: 'التوصيل متاح إلى جميع الولايات الـ58 في الجزائر',
    emptyTitle: 'سلتك فارغة',
    emptyBody: 'اكتشفي قطعاً مدروسة صُممت لتُلبس كل يوم.',
    continueShopping: 'متابعة التسوق',
    total: 'الإجمالي',
    allInclusive: 'شامل كل شيء، بما في ذلك التوصيل.',
    viewCart: 'عرض السلة',
    checkout: 'إتمام الطلب',
    items: 'العناصر',
    orderSummary: 'ملخص الطلب',
    subtotal: 'المجموع الفرعي',
    emptyCartTitle: 'سلة التسوق فارغة.',
    emptyCartBody: 'استكشفي المجموعة واعثري على القطعة التي تشبهك.',
    continueShoppingLower: 'متابعة التسوق',
    totalInclusive: 'الإجمالي الشامل، بما في ذلك التوصيل إلى ولايتك.',
    closeAria: 'إغلاق سلة التسوق',
    decrease: 'تقليل كمية',
    increase: 'زيادة كمية',
    remove: 'إزالة',
  },
  checkout: {
    title: 'إتمام الطلب',
    intro:
      'لا حاجة إلى حساب. أدخلي معلومات التوصيل وراجعي الإجمالي الشامل قبل تأكيد طلبك.',
    fullName: 'الاسم الكامل',
    phone: 'رقم الهاتف',
    email: 'البريد الإلكتروني (اختياري)',
    wilaya: 'الولاية',
    selectWilaya: 'اختاري ولايتك',
    commune: 'البلدية',
    address: 'عنوان التوصيل',
    notes: 'ملاحظات الطلب (اختياري)',
    placeOrder: 'تأكيد الطلب',
    placing: 'جارٍ تأكيد الطلب…',
    backToCart: 'العودة إلى السلة',
    orderSummary: 'ملخص الطلب',
    pieces: 'قطعة',
    delivery: 'التوصيل',
    totalAllInclusive: 'الإجمالي (شامل كل شيء)',
    finalAmount: 'هذا هو المبلغ النهائي لطلبك، بما في ذلك التوصيل إلى ولايتك.',
    cartEmptyTitle: 'سلتك فارغة',
    cartEmptyBody: 'أضيفي قطعة إلى سلتك قبل إتمام الطلب.',
    exploreCollection: 'استكشفي المجموعة',
    errors: {
      checkFields: 'يرجى التحقق من الحقول المحددة والمحاولة مرة أخرى.',
      name: 'يرجى إدخال اسمك الكامل.',
      nameLong: 'الاسم طويل جداً.',
      phone: 'أدخلي رقم هاتف جزائري صالح (مثال: 0550 00 00 00).',
      email: 'أدخلي بريداً إلكترونياً صالحاً.',
      wilaya: 'يرجى اختيار ولايتك.',
      commune: 'يرجى إدخال بلديتك.',
      address: 'يرجى إدخال عنوان التوصيل.',
      cartEmpty: 'سلتك فارغة.',
      cartUnreadable: 'تعذّرت قراءة سلتك. يرجى تحديث الصفحة والمحاولة مجدداً.',
      cartInvalid: 'سلتك غير صالحة. يرجى تحديث الصفحة والمحاولة مجدداً.',
      productUnavailable: 'أحد منتجات سلتك لم يعد متوفراً.',
      variantUnavailable: '{product} لم يعد متوفراً بهذا الخيار.',
      stockLeft: 'لم يتبقَّ سوى {stock} من {product} بهذا الخيار.',
      orderFailed: 'تعذّر تأكيد طلبك. يرجى المحاولة مرة أخرى.',
    },
  },
  search: {
    title: 'البحث',
    placeholder: 'ابحثي عن خواتم، قلادات، أقراط…',
    aria: 'البحث عن المنتجات',
    results: 'نتائج',
    browse: 'تصفحي القطع',
    noResults: 'لا توجد قطع تطابق «{query}». جرّبي بحثاً آخر.',
    close: 'إغلاق النافذة',
  },
  footer: {
    tagline: 'يلمع عليكِ.',
    description: 'مجوهرات وإكسسوارات معاصرة، مختارة لتُلبس كل يوم.',
    rights: 'جميع الحقوق محفوظة.',
    deliveryNote: 'التوصيل متاح إلى جميع الولايات الـ58 في الجزائر.',
    titles: {
      Catalog: 'الكتالوج',
      Information: 'معلومات',
      Shopping: 'التسوق',
    } as Record<string, string>,
    labels: {
      'All jewellery': 'كل المجوهرات',
      'About Us': 'من نحن',
      Delivery: 'التوصيل',
      'Terms & Conditions': 'الشروط والأحكام',
      'Privacy Policy': 'سياسة الخصوصية',
      'Payment & FAQ': 'الدفع والأسئلة الشائعة',
      'Your cart': 'سلتك',
      Checkout: 'إتمام الطلب',
      'Contact Us': 'اتصلي بنا',
    } as Record<string, string>,
  },
  info: {
    sections: infoSections,
    faqs,
  },
  language: {
    label: 'اللغة',
    fr: 'Français',
    en: 'English',
    ar: 'العربية',
    switchTo: 'تغيير اللغة',
  },
  order: {
    thankYou: 'شكراً لكِ، {name}',
    received: 'تم استلام طلبك. سيتواصل معك فريقنا على {phone} لتأكيد التفاصيل.',
    reference: 'مرجع الطلب',
    summary: 'ملخص الطلب',
    total: 'الإجمالي (شامل كل شيء)',
    deliveryDetails: 'تفاصيل التوصيل',
    next: 'ما التالي؟',
    nextText:
      'سنؤكد طلبك وخيارات الدفع المتاحة. لم يتم تنفيذ أي دفع على هذا الموقع.',
    continueShopping: 'متابعة التسوق',
  },
};
