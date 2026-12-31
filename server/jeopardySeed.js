export function createJeopardySeedSets() {
  return [
    {
      id: 'jeopardy-set-1',
      name: 'Set 1: Classic Pinoy Pasko',
      description:
        'All-time favorite Filipino Christmas food, caroling hits, traditions, holiday movies, and family fun for ages 12 to 70+.',
      categories: [
        {
          id: 'j1-cat-1',
          title: 'Noche Buena & Handaan',
          questions: [
            {
              id: 'j1-c1-50',
              value: 50,
              prompt:
                'Anong bilog na keso na may pulang wax coating ang laging bida sa Noche Buena table?',
              answer: 'Queso de Bola (Edam Cheese)',
              hint: 'Partner ng hamon at pandesal!',
            },
            {
              id: 'j1-c1-100',
              value: 100,
              prompt:
                'This sweet Filipino spaghetti is famous for having sliced hotdogs and banana ketchup — anong tawag sa style na ito?',
              answer: 'Filipino-style / Pinoy Sweet Spaghetti',
              hint: 'Hindi kumpleto ang handaan kung wala ito!',
            },
            {
              id: 'j1-c1-200',
              value: 200,
              prompt:
                'Sa tradisyonal na Bibingka na niluluto sa palayok, anong dalawang toppings ang classic na nilalagay sa ibabaw bago budburan ng niyog?',
              answer: 'Itlog na Maalat (Salted Egg) at Kesong Puti / Cheese',
              hint: 'Maalat + creamy!',
            },
          ],
        },
        {
          id: 'j1-cat-2',
          title: 'Caroling & Pinoy Hits',
          questions: [
            {
              id: 'j1-c2-50',
              value: 50,
              prompt:
                'Complete the classic caroling line: "Sa may bahay ang aming bati, Merry Christmas na ______!"',
              answer: 'Maluwalhati',
              hint: 'Starts with M...',
            },
            {
              id: 'j1-c2-100',
              value: 100,
              prompt:
                'Sinong Filipino singer ang nagiging meme tuwing September 1 dahil sa kantang "Christmas in Our Hearts"?',
              answer: 'Jose Mari Chan',
              hint: 'Whenever I see girls and boys...',
            },
            {
              id: 'j1-c2-200',
              value: 200,
              prompt:
                'Finish the iconic ABS-CBN Christmas Station ID chorus: "Star ng Pasko — Bro, ikaw ang ______!"',
              answer: 'Star ng Pasko',
              hint: '2009 Station ID anthem!',
            },
          ],
        },
        {
          id: 'j1-cat-3',
          title: 'Pasko sa Pinas',
          isGolden: true,
          questions: [
            {
              id: 'j1-c3-50',
              value: 50,
              prompt:
                'Anong tawag sa siyam na araw na misa sa madaling-araw bago mag-Pasko?',
              answer: 'Simbang Gabi (Misa de Gallo)',
              hint: 'Nagsisimula tuwing December 16.',
            },
            {
              id: 'j1-c3-100',
              value: 100,
              prompt:
                'Aling lungsod sa Pampanga ang tinaguriang "Christmas Capital of the Philippines" dahil sa Giant Lantern Festival?',
              answer: 'San Fernando, Pampanga',
              hint: 'Famous sa higanteng Parol!',
            },
            {
              id: 'j1-c3-200',
              value: 200,
              prompt:
                'Sa Filipino tradition, anong petsa opisyal na nagtatapos ang Christmas season sa Feast of the Three Kings (Epiphany) o unang Linggo ng Enero?',
              answer: 'January 6 (Three Kings / Tatlong Hari)',
              hint: 'Unang linggo ng Bagong Taon.',
            },
            {
              id: 'j1-c3-500',
              value: 500,
              prompt:
                'Anong Spanish term ang literal na ibig sabihin ng "Misa de Gallo"?',
              answer: 'Mass of the Rooster (Misa ng Tandang)',
              hint: 'Tumitilaok kapag madaling-araw!',
            },
          ],
        },
        {
          id: 'j1-cat-4',
          title: 'Holiday Movies & TV',
          questions: [
            {
              id: 'j1-c4-50',
              value: 50,
              prompt:
                'In "Home Alone", ano ang pangalan ng batang naiwan sa bahay ng pamilya niya noong Pasko?',
              answer: 'Kevin McCallister',
              hint: 'Played by Macaulay Culkin.',
            },
            {
              id: 'j1-c4-100',
              value: 100,
              prompt:
                'Anong taunang film festival sa Pilipinas ang nagsisimula tuwing December 25 sa mga sinehan?',
              answer: 'MMFF (Metro Manila Film Festival)',
              hint: 'May Parade of Stars pa ito!',
            },
            {
              id: 'j1-c4-200',
              value: 200,
              prompt:
                'Sa animated movie na "Frozen", ano ang pangalan ng snowman na mahilig sa "warm hugs"?',
              answer: 'Olaf',
              hint: 'Ginawa ni Elsa at Anna!',
            },
          ],
        },
        {
          id: 'j1-cat-5',
          title: 'Family & Barkada Vibes',
          questions: [
            {
              id: 'j1-c5-50',
              value: 50,
              prompt:
                'Kapag nagpapa-bless ang bata sa Ninong o Ninang sabay sabi ng "Merry Christmas po!", ano ang hinihintay niyang kapalit?',
              answer: 'Aguinaldo (Pamasko / Ampao)',
              hint: 'Usually nasa pulang sobre o GCash na ngayon!',
            },
            {
              id: 'j1-c5-100',
              value: 100,
              prompt:
                'Anong classic Filipino Christmas party gift exchange ang may weekly themes tulad ng "something soft" o "something useful"?',
              answer: 'Monito-Monita (Kris Kringle)',
              hint: 'Bunutan ng pangalan!',
            },
            {
              id: 'j1-c5-200',
              value: 200,
              prompt:
                'Sa Pinoy family reunions, ano ang tinatawag ng Gen Z sa "bring home" o pag-uwi ng natirang pagkain sa plastic o Tupperware?',
              answer: 'Sharon (nag-Sharon / "Babalutin ko!")',
              hint: 'Named after Megastar Sharon Cuneta\'s song "Bituing Walang Ningning"!',
            },
          ],
        },
      ],
    },

    {
      id: 'jeopardy-set-2',
      name: 'Set 2: Barkada & Reunion Edition',
      description:
        'Simbang Gabi snacks, Aguinaldo humor, 90s nostalgia vs. Gen Z, global traditions, and sing-along lyrics!',
      categories: [
        {
          id: 'j2-cat-1',
          title: 'Simbang Gabi & Bibingka',
          questions: [
            {
              id: 'j2-c1-50',
              value: 50,
              prompt:
                'Anong kulay-ube na kakanin na niluluto sa kawayan ang binebenta sa labas ng simbahan tuwing Simbang Gabi?',
              answer: 'Puto Bumbong',
              hint: 'May mantikilya, muscovado, at niyog!',
            },
            {
              id: 'j2-c1-100',
              value: 100,
              prompt:
                'Anong mainit na ginger tea drink ang madalas ipares sa bibingka at puto bumbong sa madaling-araw?',
              answer: 'Salabat',
              hint: 'Gawa sa luya!',
            },
            {
              id: 'j2-c1-200',
              value: 200,
              prompt:
                'Ayon sa pamahiing Pinoy, ano raw ang mangyayari kapag nakumpleto mo ang lahat ng 9 na araw ng Simbang Gabi?',
              answer: 'Matutupad ang wish mo (Your Christmas wish will come true)',
              hint: 'Kaya maraming nagpupuyat o gumigising nang 4 AM!',
            },
          ],
        },
        {
          id: 'j2-cat-2',
          title: 'Aguinaldo & Monito-Monita',
          questions: [
            {
              id: 'j2-c2-50',
              value: 50,
              prompt:
                'Anong kulay ng envelope o sobre ang tradisyonal na pinaglalagyan ng cash na pamasko para swerte raw?',
              answer: 'Red (Pulang Sobre / Ang Pao)',
              hint: 'Lucky color din tuwing Chinese New Year!',
            },
            {
              id: 'j2-c2-100',
              value: 100,
              prompt:
                'Sa modernong Pasko, kung wala nang malutong na cash si Ninong, saan niya madalas sinisend ang Aguinaldo via QR code?',
              answer: 'GCash (or Maya / Bank Transfer)',
              hint: 'Blue app na sikat sa Pinas!',
            },
            {
              id: 'j2-c2-200',
              value: 200,
              prompt:
                'Sa classic Filipino Exchange Gift, anong 3 items ang laging nagiging "meme gift" dahil halos lahat nakakatanggap nito?',
              answer: 'Mug, Towel (Good Morning / Face Towel), at Picture Frame',
              hint: 'Iniinuman ng kape, pamunas, at pang-display!',
            },
          ],
        },
        {
          id: 'j2-cat-3',
          title: '90s Nostalgia vs. Gen Z',
          isGolden: true,
          questions: [
            {
              id: 'j2-c3-50',
              value: 50,
              prompt:
                'Noong 90s, anong DIY musical instrument ang ginagawa ng mga batang nangangaroling gamit ang pinitpit na takip ng softdrinks at alambre?',
              answer: 'Tansan Tambourine (Tansan)',
              hint: 'Gawa sa takip ng Coke o Sprite!',
            },
            {
              id: 'j2-c3-100',
              value: 100,
              prompt:
                'Sa Gen Z slang, ano ang ibig sabihin ng "no cap" kapag sinabi mong "Best Noche Buena ever, no cap!"?',
              answer: 'No lie / Totoo / Seryoso',
              hint: 'Opposite ng "cap" (lie).',
            },
            {
              id: 'j2-c3-200',
              value: 200,
              prompt:
                'Noong 90s at early 2000s, saan nagpapadala ng "Merry Christmas!" chain messages ang mga Tito at Tita gamit ang Nokia 3310?',
              answer: 'Text Message (SMS / GM - Group Message)',
              hint: 'May kasamang ASCII Christmas tree art pa dati!',
            },
            {
              id: 'j2-c3-500',
              value: 500,
              prompt:
                'Anong sikat na 1990s Filipino sitcom ni Dolphy ang nagkaroon ng iconic Christmas episodes kasama sina Kevin, Bill, at Babalu?',
              answer: 'Home Along Da Riles',
              hint: 'Nakatira sila malapit sa riles ng tren!',
            },
          ],
        },
        {
          id: 'j2-cat-4',
          title: 'Christmas Around the World',
          questions: [
            {
              id: 'j2-c4-50',
              value: 50,
              prompt:
                'Aling bansa ang sikat sa kakaibang tradisyon ng pagkain ng KFC Fried Chicken tuwing Christmas Eve?',
              answer: 'Japan',
              hint: 'Kailangan pang mag-pre-order weeks before December 25!',
            },
            {
              id: 'j2-c4-100',
              value: 100,
              prompt:
                'In Spain and Latin America, anong phrase ang katumbas ng "Merry Christmas" na naging title din ng hit song ni José Feliciano?',
              answer: 'Feliz Navidad',
              hint: 'Prospero año y felicidad!',
            },
            {
              id: 'j2-c4-200',
              value: 200,
              prompt:
                'Saang bansa nagsimula ang modernong Christmas tree tradition noong 16th century?',
              answer: 'Germany',
              hint: 'Pinanggalingan din ng kantang "O Tannenbaum"!',
            },
          ],
        },
        {
          id: 'j2-cat-5',
          title: 'Pasko Kantahan',
          questions: [
            {
              id: 'j2-c5-50',
              value: 50,
              prompt:
                'Complete the Mariah Carey lyric: "I don\'t want a lot for Christmas, there is just ______..."',
              answer: 'One thing I need',
              hint: 'All I Want for Christmas Is You!',
            },
            {
              id: 'j2-c5-100',
              value: 100,
              prompt:
                'Sinong pop duo ang kumanta ng 1984 classic na "Last Christmas, I gave you my heart"?',
              answer: 'Wham! (George Michael & Andrew Ridgeley)',
              hint: 'One-word band name with an exclamation point!',
            },
            {
              id: 'j2-c5-200',
              value: 200,
              prompt:
                'Complete the Pinoy Christmas song by Ariel Rivera: "Sana ngayong Pasko ay ______..."',
              answer: 'Maalala mo pa rin ako',
              hint: 'Ultimate hugot Christmas song ng mga Tito at Tita!',
            },
          ],
        },
      ],
    },

    {
      id: 'jeopardy-set-3',
      name: 'Set 3: Ultimate Noche Buena Showdown',
      description:
        'Pinoy desserts, mall rush, classic Christmas lore, viral pop culture, and Tita/Tito/Lolo-Lola classics!',
      categories: [
        {
          id: 'j3-cat-1',
          title: 'Pinoy Desserts & Treats',
          questions: [
            {
              id: 'j3-c1-50',
              value: 50,
              prompt:
                'Anong creamy dessert na gawa sa fruit cocktail, all-purpose cream, at condensed milk ang laging nasa freezer tuwing Pasko?',
              answer: 'Fruit Salad (or Buko Salad)',
              hint: 'Minsan nasa Tupperware ng ice cream nakalagay!',
            },
            {
              id: 'j3-c1-100',
              value: 100,
              prompt:
                'Anong golden custard dessert na gawa sa egg yolks at gatas na niluluto sa oval tin mold (llanera) ang paborito ng lahat?',
              answer: 'Leche Flan',
              hint: 'May caramelized sugar sa ibabaw!',
            },
            {
              id: 'j3-c1-200',
              value: 200,
              prompt:
                'Anong layered Pinoy refrigerator cake ang gawa sa graham crackers, cream, condensed milk, at hinog na mangga?',
              answer: 'Mango Float (Mango Graham Cake)',
              hint: 'No-bake holiday favorite!',
            },
          ],
        },
        {
          id: 'j3-cat-2',
          title: 'Mall Rush & Shopping',
          questions: [
            {
              id: 'j3-c2-50',
              value: 50,
              prompt:
                'Saang sikat na shopping district sa Maynila pumupunta ang mga Pinoy para sa murang pang-regalo, laruan, at Christmas decor?',
              answer: 'Divisoria (or Baclaran)',
              hint: 'Siksikan pero sobrang sulit ang tawad!',
            },
            {
              id: 'j3-c2-100',
              value: 100,
              prompt:
                'Anong dalawang sikat na double-digit online shopping sales ang inaabangan ng mga Pinoy tuwing November at December?',
              answer: '11.11 at 12.12',
              hint: 'Add to cart na sa Shopee at Lazada!',
            },
            {
              id: 'j3-c2-200',
              value: 200,
              prompt:
                'Anong tawag sa annual mandatory bonus sa Pilipinas na natatanggap ng mga empleyado bago mag-December 24?',
              answer: '13th Month Pay',
              hint: 'Pinakamasayang notification sa payroll!',
            },
          ],
        },
        {
          id: 'j3-cat-3',
          title: 'Classic Christmas Lore',
          isGolden: true,
          questions: [
            {
              id: 'j3-c3-50',
              value: 50,
              prompt:
                'Ano ang pangalan ng reindeer ni Santa Claus na may kumikinang na pulang ilong?',
              answer: 'Rudolph',
              hint: 'The Red-Nosed Reindeer!',
            },
            {
              id: 'j3-c3-100',
              value: 100,
              prompt:
                'Ano ang tatlong regalong dinala ng Three Wise Men (Tatlong Hari) para kay Baby Jesus?',
              answer: 'Gold, Frankincense, and Myrrh (Ginto, Kamangyan, at Mira)',
              hint: 'Isa ay metal, dalawa ay mabangong dagta/incense.',
            },
            {
              id: 'j3-c3-200',
              value: 200,
              prompt:
                'Ano ang tawag sa Filipino Nativity scene display na may Baby Jesus, Mary, Joseph, at mga hayop sa sabsaban?',
              answer: 'Belen',
              hint: 'Spanish name ng Bethlehem!',
            },
            {
              id: 'j3-c3-500',
              value: 500,
              prompt:
                'Bukod kay Rudolph, magbigay ng kahit APAT (4) sa original 8 reindeer ni Santa Claus!',
              answer: 'Any 4 of: Dasher, Dancer, Prancer, Vixen, Comet, Cupid, Donner, Blitzen',
              hint: 'Galing sa poem na "\'Twas the Night Before Christmas".',
            },
          ],
        },
        {
          id: 'j3-cat-4',
          title: 'Pop Culture & Viral Holiday',
          questions: [
            {
              id: 'j3-c4-50',
              value: 50,
              prompt:
                'Sinong berdeng karakter ni Dr. Seuss ang laging naiinis sa Pasko at tinangkang nakawin ito mula sa Whoville?',
              answer: 'The Grinch',
              hint: 'May aso siyang nagngangalang Max!',
            },
            {
              id: 'j3-c4-100',
              value: 100,
              prompt:
                'Anong sikat na P-pop girl group ("Nation\'s Girl Group") ang madalas pinapatugtog ng Gen Z at Millennials sa Christmas party dance challenges?',
              answer: 'BINI',
              hint: 'Pantropiko, Salamin Salamin!',
            },
            {
              id: 'j3-c4-200',
              value: 200,
              prompt:
                'Sa movie na "Elf", ano ang 4 main food groups ayon kay Buddy the Elf?',
              answer: 'Candy, Candy Canes, Candy Corns, and Syrup',
              hint: 'Puro matamis!',
            },
          ],
        },
        {
          id: 'j3-cat-5',
          title: 'Lolo, Lola & Tito Classics',
          questions: [
            {
              id: 'j3-c5-50',
              value: 50,
              prompt:
                'Anong sikat na Christmas party game ang kailangan mong umupo agad sa upuan paghinto ng tugtog?',
              answer: 'Trip to Jerusalem (Musical Chairs)',
              hint: 'Laging nauubusan ng upuan ang huli!',
            },
            {
              id: 'j3-c5-100',
              value: 100,
              prompt:
                'Anong kanta sa videoke ang laging "bawal" kantahin ng mga Tito sa Christmas party dahil sa urban legend na nagkakaaway daw?',
              answer: '"My Way" (Frank Sinatra)',
              hint: 'And now, the end is near...',
            },
            {
              id: 'j3-c5-200',
              value: 200,
              prompt:
                'Anong classic Filipino parlor game ang kailangan mong ipasa ang calamansi o itlog gamit lang ang kutsara sa bibig?',
              answer: 'Calamansi Relay (Egg & Spoon Relay)',
              hint: 'Bawal hawakan ng kamay!',
            },
          ],
        },
      ],
    },
    createJeopardySet4(),
  ];
}

export function createJeopardySet4() {
  return {
    id: 'jeopardy-set-4',
    name: 'Set 4: Witty & Modern Pasko',
    description:
      'Witty riddles, modern Pinoy handaan & budol, viral hits, and bawal mag-overthink brain teasers!',
    categories: [
      {
        id: 'j4-cat-1',
        title: 'Witty & Utak-Pasko',
        questions: [
          {
            id: 'j4-c1-50',
            value: 50,
            prompt:
              "What kind of ball doesn't bounce, can't be kicked, and melts immediately if you bring it to the Philippines?",
            answer: 'A snowball',
            hint: 'Made of cold white stuff you only see in winter.',
          },
          {
            id: 'j4-c1-100',
            value: 100,
            prompt: 'Anong letra sa alphabet ang "nawawala" tuwing Pasko?',
            answer: 'Letter L (No-L / Noel)',
            hint: 'Think of a classic Christmas word that sounds like "no [letter]".',
          },
          {
            id: 'j4-c1-200',
            value: 200,
            prompt:
              'A family has 5 daughters, and each daughter has 1 brother. Ilan lahat ang magkakapatid na makakatanggap ng aguinaldo?',
            answer: '6 (all 5 sisters share the same 1 brother)',
            hint: "Don't multiply—they are all in the same family!",
          },
        ],
      },
      {
        id: 'j4-cat-2',
        title: 'Modern Handaan & Budol',
        questions: [
          {
            id: 'j4-c2-50',
            value: 50,
            prompt:
              'Anong "orange app" at "blue app" ang madalas dahilan kung bakit ubos na ang Christmas bonus bago pa mag-December 15?',
            answer: 'Shopee and Lazada',
            hint: 'Online shopping apps with 11.11 and 12.12 sales.',
          },
          {
            id: 'j4-c2-100',
            value: 100,
            prompt:
              "What popular ice cream brand's plastic tub is famously recycled in Filipino freezers to store frozen tilapia or leftover ulam instead of ice cream?",
            answer: 'Selecta (accept Magnolia)',
            hint: 'The ultimate Pinoy freezer betrayal.',
          },
          {
            id: 'j4-c2-200',
            value: 200,
            prompt:
              'What Japanese-inspired creamy, baked seafood tray (usually made with crabsticks, kewpie mayo, and wrapped in nori sheets) became a modern Pinoy Noche Buena staple in the 2020s?',
            answer: 'Baked Sushi',
            hint: 'Served in an aluminum foil tray and scooped onto seaweed sheets.',
          },
        ],
      },
      {
        id: 'j4-cat-3',
        title: 'Modern Pasko sa Pinas',
        isGolden: true,
        questions: [
          {
            id: 'j4-c3-50',
            value: 50,
            prompt:
              'Kapag pumasok na ang September 1, sinong Filipino singer ang biglang sumisilip sa mga memes at mall speakers?',
            answer: 'Jose Mari Chan',
            hint: '"Whenever I see girls and boys..."',
          },
          {
            id: 'j4-c3-100',
            value: 100,
            prompt:
              'Sa modernong pamamasko, imbes na sobre o palad, ano ang pina-flash ngayon ng mga inaanak sa phone nila para makahingi ng aguinaldo?',
            answer: 'QR Code (GCash / Maya QR)',
            hint: 'Cashless na ang pamamasko!',
          },
          {
            id: 'j4-c3-200',
            value: 200,
            prompt:
              'What is the modern Filipino slang word used when you get tempted by friends or TikTok into buying Christmas gifts you never planned to buy?',
            answer: 'Budol (or Nabudol)',
            hint: 'Starts with "B" — "Add to cart!"',
          },
          {
            id: 'j4-c3-500',
            value: 500,
            prompt:
              'Aside from the ₱1,000 bill, the Bangko Sentral ng Pilipinas (BSP) released three newer polymer banknotes that make aguinaldo crisp and waterproof. Name all three denominations.',
            answer: '₱50, ₱100, and ₱500',
            hint: 'Look closely at the numbers right on this Jeopardy board!',
          },
        ],
      },
      {
        id: 'j4-cat-4',
        title: 'Viral, Reels & Pop Culture',
        questions: [
          {
            id: 'j4-c4-50',
            value: 50,
            prompt:
              'Which pop diva\'s 1994 hit "All I Want for Christmas Is You" is famously joked online as "defrosting" every November 1?',
            answer: 'Mariah Carey',
            hint: '"It\'s tiiiiime!"',
          },
          {
            id: 'j4-c4-100',
            value: 100,
            prompt:
              'Sinong P-pop group ang tinaguriang "Nation\'s Girl Group" na nagpasikat ng "Pantropiko" at "Salamin, Salamin" na laging sinasayaw sa mga Christmas party?',
            answer: 'BINI',
            hint: '8-member Filipino girl group.',
          },
          {
            id: 'j4-c4-200',
            value: 200,
            prompt:
              'What mega-viral song by Bruno Mars and ROSÉ of BLACKPINK had kids, titos, and titas chanting a Korean drinking game at parties?',
            answer: '"APT." (Apateu)',
            hint: 'Three-letter title repeated over and over in the chorus.',
          },
        ],
      },
      {
        id: 'j4-cat-5',
        title: 'Bawal Mag-Overthink',
        questions: [
          {
            id: 'j4-c5-50',
            value: 50,
            prompt: 'What has 13 hearts, but no lungs, no stomach, and no brain?',
            answer: 'A deck of playing cards',
            hint: 'Used for Tongits, Pusoy Dos, or Lucky 9.',
          },
          {
            id: 'j4-c5-100',
            value: 100,
            prompt: 'Anak siya ng nanay at tatay mo, pero hindi mo siya kapatid. Sino siya?',
            answer: 'Ikaw (Yourself)',
            hint: 'Look in the mirror.',
          },
          {
            id: 'j4-c5-200',
            value: 200,
            prompt: 'Anong buwan sa kalendaryo ang pinakamaikli (shortest)?',
            answer: 'May (only 3 letters)',
            hint: 'Think about the spelling, not the number of days!',
          },
        ],
      },
    ],
  };
}
