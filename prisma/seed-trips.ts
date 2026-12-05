import { PrismaClient } from '@prisma/client';

export async function seedTrips(prisma: PrismaClient) {
  console.log('Seeding curated trips...');

  // Helper to fetch place id by slug
  const places = await prisma.place.findMany({
    select: { id: true, slug: true },
  });
  const placeMap = new Map(places.map((p) => [p.slug, p.id]));

  const cities = await prisma.city.findMany({
    select: { id: true, slug: true },
  });
  const cityMap = new Map(cities.map((c) => [c.slug, c.id]));

  const curatedTripsData = [
    {
      slug: 'vorotan-gorge-and-tatev',
      titleEn: 'Vorotan Gorge & Tatev Wonders',
      titleHy: 'Որոտանի կիրճ և Տաթևի հրաշալիքները',
      subtitleEn: 'The medieval cliffside monastery, longest cable car, and swinging bridge.',
      subtitleHy: 'Միջնադարյան ժայռափոր վանքը, ամենաերկար ճոպանուղին և ճոճվող կամուրջը։',
      descriptionEn:
        'Embark on an unforgettable journey through the Vorotan canyon. Soar over the breathtaking gorge on the Wings of Tatev, discover the spiritual heart of medieval Armenia at Tatev Monastery, marvel at the natural travertine of Devils Bridge, and walk the suspended rope bridge of cave-village Khndzoresk.',
      descriptionHy:
        'Ճամփորդություն Որոտանի հիասքանչ կիրճով։ Թռիչք «ՏաԹևեր» ճոպանուղով, Տաթևի միջնադարյան վանական համալիրի այցելություն, բնական Սատանի կամուրջ և Խնձորեսկի ճոճվող կամուրջ։',
      image:
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
      timeAvailable: '1_DAY',
      durationHours: 7.5,
      distanceKm: 65.0,
      interests: ['NATURE', 'HISTORY', 'PHOTOGRAPHY', 'ADVENTURE'],
      cityId: cityMap.get('goris') ?? null,
      featured: true,
      sortOrder: 1,
      published: true,
      stops: [
        {
          placeSlug: 'wings-of-tatev',
          customNameEn: 'Wings of Tatev Cableway',
          customNameHy: '«ՏաԹևեր» ճոպանուղի',
          dayNumber: 1,
          stopOrder: 1,
          recommendedDurationMin: 45,
          travelFromPrevKm: 0,
          travelFromPrevMin: 0,
          noteEn: 'Take the aerial tramway from Halidzor to Tatev over the spectacular Vorotan Gorge.',
          noteHy: 'Թռիչք Հալիձորից դեպի Տաթև Որոտանի անդնդախոր կիրճի վրայով։',
        },
        {
          placeSlug: 'tatev-monastery',
          customNameEn: 'Tatev Monastery',
          customNameHy: 'Տաթևի վանական համալիր',
          dayNumber: 1,
          stopOrder: 2,
          recommendedDurationMin: 90,
          travelFromPrevKm: 5.7,
          travelFromPrevMin: 15,
          noteEn: 'Explore the 9th-century monastic university, oil mill, and the swinging pillar (Gavazan).',
          noteHy: 'Ծանոթացեք 9-րդ դարի համալսարանին, յուղաղացին և Գավազան սյանը։',
        },
        {
          placeSlug: 'satani-kamurj',
          customNameEn: "Devil's Bridge (Satani Kamurj)",
          customNameHy: 'Սատանի կամուրջ',
          dayNumber: 1,
          stopOrder: 3,
          recommendedDurationMin: 45,
          travelFromPrevKm: 6.2,
          travelFromPrevMin: 15,
          noteEn: 'Natural travertine bridge and warm mineral spring pools deep in the canyon.',
          noteHy: 'Բնական կամուրջ և տաք հանքային ջրեր կիրճի հատակում։',
        },
        {
          placeSlug: 'old-khndzoresk',
          customNameEn: 'Old Khndzoresk Cave Town & Bridge',
          customNameHy: 'Հին Խնձորեսկի քարանձավային քաղաք և կամուրջ',
          dayNumber: 1,
          stopOrder: 4,
          recommendedDurationMin: 90,
          travelFromPrevKm: 42.0,
          travelFromPrevMin: 55,
          noteEn: 'Walk across the 160-meter swinging suspension bridge and explore ancient cave dwellings.',
          noteHy: 'Քայլեք 160 մետրանոց ճոճվող կամրջով և ուսումնասիրեք քարանձավային բնակավայրերը։',
        },
      ],
    },
    {
      slug: 'kapan-khustup-and-fortresses',
      titleEn: 'Kapan Fortresses & Khustup Foothills',
      titleHy: 'Կապանի ամրոցները և Խուստուփի լանջերը',
      subtitleEn: 'Vahanavank sanctuary, Davit Bek strongholds, and the sacred peak.',
      subtitleHy: 'Վահանավանք, Դավիթ Բեկի ամրոցները և սուրբ լեռնագագաթը։',
      descriptionEn:
        'Discover the defensive power and spiritual legacy of Syunik around Kapan. Visit the tranquil royal Vahanavank Monastery nestled in dense oak forests, explore the heroic Halidzor and Baghaberd fortresses, and head to the scenic foothills of Mount Khustup.',
      descriptionHy:
        'Բացահայտեք Սյունիքի ռազմական և հոգևոր հզորությունը Կապանի շուրջ։ Վահանավանք, Հալիձորի և Բաղաբերդի ամրոցներ, և Խուստուփ լեռան գեղատեսիլ նախալեռները։',
      image:
        'https://images.unsplash.com/photo-1548625361-195fe21b6d19?auto=format&fit=crop&w=1200&q=80',
      timeAvailable: '1_DAY',
      durationHours: 6.5,
      distanceKm: 48.0,
      interests: ['HISTORY', 'NATURE', 'CULTURE', 'PHOTOGRAPHY'],
      cityId: cityMap.get('kapan') ?? null,
      featured: true,
      sortOrder: 2,
      published: true,
      stops: [
        {
          placeSlug: 'vahanavank',
          customNameEn: 'Vahanavank Monastery',
          customNameHy: 'Վահանավանք',
          dayNumber: 1,
          stopOrder: 1,
          recommendedDurationMin: 60,
          travelFromPrevKm: 0,
          travelFromPrevMin: 0,
          noteEn: '10th-century royal burial ground of Syunik kings set amidst peaceful woodland.',
          noteHy: 'Սյունյաց թագավորների 10-րդ դարի դամբարանավայրը անտառապատ հովտում։',
        },
        {
          placeSlug: 'halidzor-fortress',
          customNameEn: 'Halidzor Fortress',
          customNameHy: 'Հալիձորի բերդ',
          dayNumber: 1,
          stopOrder: 2,
          recommendedDurationMin: 60,
          travelFromPrevKm: 8.5,
          travelFromPrevMin: 18,
          noteEn: 'Headquarters of Davit Bek and the epicenter of the 18th-century liberation struggle.',
          noteHy: 'Դավիթ Բեկի ռազմական կենտրոնը և 18-րդ դարի ազատագրական պայքարի միջնաբերդը։',
        },
        {
          placeSlug: 'baghaberd-fortress',
          customNameEn: 'Baghaberd Fortress',
          customNameHy: 'Բաղաբերդ ամրոց',
          dayNumber: 1,
          stopOrder: 3,
          recommendedDurationMin: 45,
          travelFromPrevKm: 14.0,
          travelFromPrevMin: 22,
          noteEn: 'The last citadel of the Syunik Kingdom overlooking the Voghji river gorge.',
          noteHy: 'Սյունյաց թագավորության վերջին հենակետը Ողջի գետի կիրճի վրա։',
        },
        {
          placeSlug: 'mount-khustup',
          customNameEn: 'Mount Khustup Foothills & Trailhead',
          customNameHy: 'Խուստուփ լեռան ստորոտ',
          dayNumber: 1,
          stopOrder: 4,
          recommendedDurationMin: 90,
          travelFromPrevKm: 22.0,
          travelFromPrevMin: 45,
          noteEn: 'Breathtaking panoramic views of the legendary 3,206m peak and Garegin Nzhdeh resting place.',
          noteHy: 'Հիասքանչ տեսարան դեպի 3,206 մ գագաթը և Գարեգին Նժդեհի հիշատակի վայրը։',
        },
      ],
    },
    {
      slug: 'ancient-secrets-of-sisian',
      titleEn: 'Ancient Secrets & Waterfalls of Sisian',
      titleHy: 'Սիսիանի հնագույն գաղտնիքներն ու ջրվեժները',
      subtitleEn: 'Prehistoric stone circles, roaring cascades, and cliffside shrines.',
      subtitleHy: 'Նախապատմական քարակույտեր, շառաչուն ջրվեժ և ժայռափոր սրբավայր։',
      descriptionEn:
        'Travel back thousands of years in Sisian. Explore the megalithic observatory of Zorats Karer (Carahunge), cool down by the stunning Shaki Waterfall, and discover the Vorotnavank monastic complex high above the river.',
      descriptionHy:
        'Ճամփորդություն ժամանակի միջով Սիսիանում։ Զորաց Քարերի մեգալիթյան աստղադիտարան, Շաքիի հիասքանչ ջրվեժ և Որոտնավանք վանական համալիր։',
      image:
        'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
      timeAvailable: 'HALF_DAY',
      durationHours: 4.5,
      distanceKm: 32.0,
      interests: ['HISTORY', 'NATURE', 'PHOTOGRAPHY', 'CULTURE'],
      cityId: cityMap.get('sisian') ?? null,
      featured: true,
      sortOrder: 3,
      published: true,
      stops: [
        {
          placeSlug: 'zorats-karer',
          customNameEn: 'Zorats Karer (Carahunge Observatory)',
          customNameHy: 'Զորաց Քարեր (Քարահունջ)',
          dayNumber: 1,
          stopOrder: 1,
          recommendedDurationMin: 60,
          travelFromPrevKm: 0,
          travelFromPrevMin: 0,
          noteEn: 'Bronze Age megalithic complex with 223 basalt menhirs with carved circular telescopes.',
          noteHy: 'Բրոնզեդարյան մեգալիթյան համալիր՝ 223 բազալտե քարերով և դիտանցքերով։',
        },
        {
          placeSlug: 'shaki-waterfall',
          customNameEn: 'Shaki Waterfall',
          customNameHy: 'Շաքիի ջրվեժ',
          dayNumber: 1,
          stopOrder: 2,
          recommendedDurationMin: 45,
          travelFromPrevKm: 8.0,
          travelFromPrevMin: 14,
          noteEn: 'An 18-meter powerful waterfall tumbling down basalt columns in a green gorge.',
          noteHy: '18 մետր բարձրությամբ հզոր ջրվեժ բազալտե սյուների արանքում։',
        },
        {
          placeSlug: 'vorotnavank',
          customNameEn: 'Vorotnavank Monastery',
          customNameHy: 'Որոտնավանք',
          dayNumber: 1,
          stopOrder: 3,
          recommendedDurationMin: 60,
          travelFromPrevKm: 16.0,
          travelFromPrevMin: 22,
          noteEn: '10th-century medieval religious and educational center perched above the Vorotan.',
          noteHy: '10-րդ դարի կրոնական և մշակութային կենտրոն Որոտանի կիրճի եզրին։',
        },
      ],
    },
    {
      slug: 'grand-syunik-odyssey',
      titleEn: 'The Grand Syunik Odyssey (3 Days)',
      titleHy: 'Մեծ Սյունյաց ոդիսական (3 օր)',
      subtitleEn: 'The comprehensive route through all four historic regions of Syunik.',
      subtitleHy: 'Համապարփակ երթուղի Սյունիքի բոլոր 4 պատմական շրջաններով։',
      descriptionEn:
        'Experience the very best of Southern Armenia in three days. Day 1 explores Sisian and Goris with ancient stones and cave towns. Day 2 features the heights of Tatev and Kapan medieval fortresses. Day 3 ventures south to Meghri on the border of Iran with historic orchards and Silk Road heritage.',
      descriptionHy:
        'Եռօրյա մեծ ճանապարհորդություն Սյունիքով։ Օր 1՝ Սիսիան և Գորիս (Զորաց Քարեր, Խնձորեսկ), Օր 2՝ Տաթև և Կապան (Վահանավանք, Խուստուփ), Օր 3՝ Մեղրի և Արաքսի հովիտ։',
      image:
        'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
      timeAvailable: '2_3_DAYS',
      durationHours: 24.0,
      distanceKm: 280.0,
      interests: ['NATURE', 'HISTORY', 'ADVENTURE', 'FOOD', 'PHOTOGRAPHY', 'CULTURE', 'RELAXATION'],
      cityId: null,
      featured: true,
      sortOrder: 4,
      published: true,
      stops: [
        {
          placeSlug: 'zorats-karer',
          customNameEn: 'Day 1: Zorats Karer (Carahunge)',
          customNameHy: 'Օր 1՝ Զորաց Քարեր',
          dayNumber: 1,
          stopOrder: 1,
          recommendedDurationMin: 60,
          travelFromPrevKm: 0,
          travelFromPrevMin: 0,
          noteEn: 'Start your expedition at the ancient astronomical stone observatory.',
          noteHy: 'Սկսեք ճանապարհորդությունը հնագույն աստղադիտարանից։',
        },
        {
          placeSlug: 'shaki-waterfall',
          customNameEn: 'Day 1: Shaki Waterfall',
          customNameHy: 'Օր 1՝ Շաքիի ջրվեժ',
          dayNumber: 1,
          stopOrder: 2,
          recommendedDurationMin: 45,
          travelFromPrevKm: 8.0,
          travelFromPrevMin: 15,
          noteEn: 'Scenic stop at the cascade before heading east towards Goris.',
          noteHy: 'Հիասքանչ կանգառ ջրվեժի մոտ նախքան Գորիս մեկնելը։',
        },
        {
          placeSlug: 'old-khndzoresk',
          customNameEn: 'Day 1: Old Khndzoresk Cave Town',
          customNameHy: 'Օր 1՝ Հին Խնձորեսկ',
          dayNumber: 1,
          stopOrder: 3,
          recommendedDurationMin: 90,
          travelFromPrevKm: 45.0,
          travelFromPrevMin: 50,
          noteEn: 'Suspension bridge walk and troglodyte cave exploration. Overnight in Goris.',
          noteHy: 'Ճոճվող կամուրջ և քարանձավային քաղաք։ Գիշերակաց Գորիսում։',
        },
        {
          placeSlug: 'wings-of-tatev',
          customNameEn: 'Day 2: Wings of Tatev & Monastery',
          customNameHy: 'Օր 2՝ «ՏաԹևեր» և Տաթևի վանք',
          dayNumber: 2,
          stopOrder: 4,
          recommendedDurationMin: 120,
          travelFromPrevKm: 32.0,
          travelFromPrevMin: 40,
          noteEn: 'Morning flight across Vorotan Gorge and tour of Tatev Monastery.',
          noteHy: 'Առավոտյան թռիչք ճոպանուղով և Տաթևի վանքի շրջայց։',
        },
        {
          placeSlug: 'vahanavank',
          customNameEn: 'Day 2: Vahanavank Monastery (Kapan)',
          customNameHy: 'Օր 2՝ Վահանավանք (Կապան)',
          dayNumber: 2,
          stopOrder: 5,
          recommendedDurationMin: 60,
          travelFromPrevKm: 62.0,
          travelFromPrevMin: 75,
          noteEn: 'Scenic drive down to Kapan through the forested valleys. Overnight in Kapan.',
          noteHy: 'Ճանապարհ դեպի Կապան անտառապատ լեռնանցքներով։ Գիշերակաց Կապանում։',
        },
        {
          placeSlug: 'mount-khustup',
          customNameEn: 'Day 3: Khustup Panorama & Meghri Borderlands',
          customNameHy: 'Օր 3՝ Խուստուփի տեսարան և Մեղրի',
          dayNumber: 3,
          stopOrder: 6,
          recommendedDurationMin: 90,
          travelFromPrevKm: 35.0,
          travelFromPrevMin: 50,
          noteEn: 'Drive over Meghri Pass (2,535m) down to the subtropical orchards of Meghri.',
          noteHy: 'Անցում Մեղրու լեռնանցքով (2,535 մ) դեպի մերձարևադարձային Մեղրի։',
        },
      ],
    },
  ];

  for (const t of curatedTripsData) {
    const { stops, ...tripData } = t;

    // Delete existing trip by slug if re-running
    const existing = await prisma.curatedTrip.findUnique({
      where: { slug: tripData.slug },
    });

    if (existing) {
      await prisma.curatedTrip.delete({ where: { id: existing.id } });
    }

    await prisma.curatedTrip.create({
      data: {
        ...tripData,
        stops: {
          create: stops.map((s) => ({
            placeId: s.placeSlug ? placeMap.get(s.placeSlug) ?? null : null,
            customNameEn: s.customNameEn,
            customNameHy: s.customNameHy,
            dayNumber: s.dayNumber,
            stopOrder: s.stopOrder,
            recommendedDurationMin: s.recommendedDurationMin,
            travelFromPrevKm: s.travelFromPrevKm,
            travelFromPrevMin: s.travelFromPrevMin,
            noteEn: s.noteEn,
            noteHy: s.noteHy,
          })),
        },
      },
    });
  }

  console.log(`Seeded ${curatedTripsData.length} curated trips successfully.`);
}
