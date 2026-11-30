import type { CuratedPageSection } from '../types/book';

export const CURATED_BOOK_CONTENT: Record<string, CuratedPageSection[]> = {
  'celestial-cartography-1884': [
    {
      chapterTitle: 'Prologue · Of the Vault of Heaven',
      subtitle: 'ROYAL OBSERVATORY ARCHIVES · 1884',
      bodyParagraphs: [
        'Whoever lifts his gaze upon a cloudless winter night discovers not a mere scattering of silver dust, but a disciplined architecture of spheres, meridians, and ancient harmonies.',
        'In compiling this Compendium, it has been our solemn endeavour to preserve the copperplate projections, equinoctial tables, and mariners’ asterisms recorded across three centuries of nocturnal vigil.',
      ],
      marginalia: '“Observe first the Pole Star; all other harmonies turn about her silent vigil.”',
      illustrationType: 'celestial-sphere',
      illustrationCaption: 'PLATE I · THE ARMILLARY & EQUINOCTIAL SPHERE',
    },
    {
      chapterTitle: 'Caput I · The Celestial Sphere',
      subtitle: 'DECLINATION & RIGHT ASCENSION',
      bodyParagraphs: [
        'The astronomer conceives the firmament as a hollow globe of infinite radius centered upon the observer’s eye. Along this crystalline vault run two principal circles: the celestial equator and the ecliptic.',
        'Where the Sun crosses the equator in vernal spring stands the First Point of Aries, the zero meridian from which right ascension is measured eastward in hours and minutes of sidereal time.',
      ],
    },
    {
      chapterTitle: 'Caput II · Northern Asterisms',
      subtitle: 'THE CIRCUMPOLAR CONSTELLATIONS',
      bodyParagraphs: [
        'Around the northern pivot wheel the Great Bear, Cassiopeia upon her tilted throne, and Draco winding like a brass serpent between the twin Dippers.',
        'Because these figures never sink beneath the horizon of Greenwich or Edinburgh, they serve the night watchman as an eternal clock face etched in starlight.',
      ],
      illustrationType: 'constellation-map',
      illustrationCaption: 'FIG. II · URSA MAJOR, POLARIS & DRACO PROJECTION',
    },
    {
      chapterTitle: 'Caput III · Reading the Planisphere',
      subtitle: 'PROJECTION OF STEREOGRAPHIC ARCS',
      bodyParagraphs: [
        'To flatten a curved hemisphere onto rag paper without distorting angles requires stereographic projection from the South Celestial Pole onto the equatorial plane.',
        'Every circle on the sphere thus remains a true circle on the chart, allowing navigators to lay brass dividers directly across the parchment.',
      ],
    },
    {
      chapterTitle: 'Caput IV · Lunar Observations',
      subtitle: 'SELENOGRAPHY & TERMINATOR SHADOWS',
      bodyParagraphs: [
        'Along the jagged line where sunlight meets lunar night—called the terminator—crater rims cast elongated ebony shadows across the Sea of Tranquillity and the Apennine escarpments.',
        'By timing the occultation of bright stars behind the dark limb of the waxing crescent, careful observers calculate longitude at sea within a league.',
      ],
      illustrationType: 'lunar-phases',
      illustrationCaption: 'PLATE III · OCTANTS & CRATER TERMINATOR SHADOWS',
    },
    {
      chapterTitle: 'Caput V · Of Lunar Mares & Tides',
      subtitle: 'EPHEMERIS NOTES · AUTUMN EQUINOX',
      bodyParagraphs: [
        'Early cartographers mistook the dark basaltic plains of Tycho’s neighbour for tranquil oceans, naming them Mare Imbrium and Oceanus Procellarum.',
        'Though dry as pumice, their gravitational pull governs every harbour bar and estuary from Dover to Canton.',
      ],
      marginalia: 'Keeper’s Note: Spring tides peak thirty-six hours after syzygy.',
    },
    {
      chapterTitle: 'Caput VI · The Brass Astrolabe',
      subtitle: 'INSTRUMENTUM UNIVERSALE',
      bodyParagraphs: [
        'Suspended from the thumb by a swivel ring, the planispheric astrolabe brings the entire dome of heaven into the palm of the hand.',
        'By rotating the pierced rete over an engraved climate tympan until the pointer for Vega aligns with its measured altitude, the scholar reads the hour instantly.',
      ],
      illustrationType: 'astrolabe',
      illustrationCaption: 'FIG. IV · ENGRAVED RETE & ALIDADE RULE',
    },
    {
      chapterTitle: 'Caput VII · Ancient Navigation',
      subtitle: 'CROSS-STAFF, SEXTANT & CHRONOMETER',
      bodyParagraphs: [
        'Before marine chronometers kept Greenwich time amid rolling swells, captains shot the noon Sun with wooden cross-staffs and prayed the clouds would part.',
        'A single degree of error in latitude meant missing an entire archipelago; thus brass verniers and ivory scales became more prized than bullion.',
      ],
    },
    {
      chapterTitle: 'Caput VIII · Planetary Wanderers',
      subtitle: 'RETROGRADE LOOPS & CONJUNCTIONS',
      bodyParagraphs: [
        'Unlike the fixed stars, the five naked-eye planets—Mercury, Venus, Mars, Jupiter, and Saturn—weave serpentine loops along the zodiacal belt.',
        'When Earth overtakes Mars at opposition, the red wanderer appears to pause among the stars of Aquarius and drift backward for seventy nights.',
      ],
      illustrationType: 'planetary-orbits',
      illustrationCaption: 'PLATE V · HELIOCENTRIC ELLIPSES & SYNODIC ARCS',
    },
    {
      chapterTitle: 'Caput IX · The Jovian Moons',
      subtitle: 'GALILEAN SATELLITES AS SKY CLOCK',
      bodyParagraphs: [
        'Through a two-inch brass refractor, four pinpoint lanterns—Io, Europa, Ganymede, and Callisto—shuttle endlessly before Jupiter’s banded disc.',
        'Their eclipses into the giant planet’s shadow furnish a universal timepiece visible simultaneously from London, Cairo, and Madras.',
      ],
    },
    {
      chapterTitle: 'Caput X · Star Catalogues & Magnitudes',
      subtitle: 'FROM HIPPARCHUS TO BONNER DURCHMUSTERUNG',
      bodyParagraphs: [
        'Stars of the first magnitude—Sirius, Vega, Arcturus, and Capella—blaze like lanterns against velvet; those of the sixth hover at the threshold of unaided vision.',
        'In our ledger, double stars are marked with twin gilded ticks, distinguishing azure companions from amber primaries.',
      ],
      marginalia: 'Albireo in Cygnus: Topaz primary paired with sapphire companion.',
    },
    {
      chapterTitle: 'Caput XI · Comets & Nebulous Clouds',
      subtitle: 'TRANSIENT VISITORS OF THE DEEP',
      bodyParagraphs: [
        'When a long-period comet sweeps past perihelion, solar radiation drives its luminous plume millions of miles away from the Sun.',
        'Among the faint wisps of Orion’s sword and Andromeda’s girdle lie nurseries of unborn suns waiting for wider mirrors.',
      ],
    },
    {
      chapterTitle: 'Caput XII · Equinoctial Precession',
      subtitle: 'THE GREAT YEAR OF 25,772 SOLSTICES',
      bodyParagraphs: [
        'Like a spinning top nodding slowly upon an oak table, Earth’s axis traces a wide circle among the stars once every twenty-six millennia.',
        'Twelve thousand years hence, brilliant Vega shall inherit the throne of Polaris as guardian of the northern pole.',
      ],
    },
    {
      chapterTitle: 'Colophon · Notes from Greenwich',
      subtitle: 'FINIS COMPENDII · MDCCCLXXXIV',
      bodyParagraphs: [
        'Here concludes the first folio of Celestial Cartography, engraved on cotton rag and bound in midnight calfskin for the private archive.',
        'May every scholar who turns these gilded leaves find clarity beneath dark skies and steady bearings on distant seas.',
      ],
    },
  ],

  'botanicals-old-world': [
    {
      chapterTitle: 'Prologue · Of Old-World Simples',
      subtitle: 'GUILD OF APOTHECARIES · 1872',
      bodyParagraphs: [
        'Long before glass retorts and coal-tar distillates entered the chemist’s shop, every remedy grew beside stone walls, forest brooks, and monastery cloisters.',
        'This herbarium gathers pressed specimens, root cross-sections, and careful cautions handed down by field botanists across Europe.',
      ],
      marginalia: '“Gather herbs when morning dew has lifted, ere noon sun draws out their volatile oils.”',
      illustrationType: 'botanical-belladonna',
      illustrationCaption: 'PLATE I · ATROPA BELLADONNA & ROOT SYSTEM',
    },
    {
      chapterTitle: 'Caput I · The Cloister Physic Garden',
      subtitle: 'QUARTERS OF CULINARY & MEDICINAL FLORA',
      bodyParagraphs: [
        'Arranged in four geometric beds divided by gravel walks, the traditional physic garden paired bitter tonics with aromatic mints and soothing mucilages.',
        'Each wooden label bore both the Linnaean binomial and the folk name spoken by village herbalists.',
      ],
    },
    {
      chapterTitle: 'Caput II · Classification by Blossom',
      subtitle: 'STAMEN, PISTIL & COROLLA GEOMETRY',
      bodyParagraphs: [
        'To classify an unfamiliar specimen, the botanist examines first the symmetry of its petals, the count of its stamens, and the attachment of its ovary.',
        'Whether umbel, raceme, or solitary bell, every flower discloses its kinship when dissected beneath a brass hand lens.',
      ],
      illustrationType: 'botanical-foxglove',
      illustrationCaption: 'FIG. II · DIGITALIS PURPUREA · COROLLA & STAMENS',
    },
    {
      chapterTitle: 'Caput III · Digitalis Purpurea',
      subtitle: 'FOXGLOVE OF THE WESTERN HEDGEROWS',
      bodyParagraphs: [
        'Harvested in its second summer before the tall spire of spotted bells fades, the dried foxglove leaf demands scrupulous dosage measured in fractions of a grain.',
        'Physician William Withering proved its power over dropsical swellings, turning rustic hedgerow lore into precise clinical craft.',
      ],
      marginalia: 'Caution: Never exceed two grains of powdered leaf without pulse observation.',
    },
    {
      chapterTitle: 'Caput IV · Pteridophyta & Woodland Ferns',
      subtitle: 'SPORANGIA & FROND VENATION',
      bodyParagraphs: [
        'In damp ravines where sunlight filters through beech canopies, unfurling crosiers of Dryopteris trace living logarithmic spirals.',
        'Pressed between blotters of unsized linen, their delicate pinnae retain emerald tones for decades in closed herbarium cabinets.',
      ],
      illustrationType: 'botanical-fern',
      illustrationCaption: 'PLATE III · DRYOPTERIS FILIX-MAS · FROND & SORI',
    },
    {
      chapterTitle: 'Caput V · Atropa Belladonna',
      subtitle: 'NIGHTSHADE OF LIMESTONE RUINS',
      bodyParagraphs: [
        'Bearing dusky purple bells and glossy ebony berries, deadly nightshade thrives near old chalk quarries and crumbling abbey foundations.',
        'The apothecary stores its tincture strictly in amber phials sealed with crimson wax, apart from all culinary cordials.',
      ],
    },
    {
      chapterTitle: 'Caput VI · Rootlore & Rhizomes',
      subtitle: 'MANDRAGORA, VALERIAN & GENTIAN',
      bodyParagraphs: [
        'Beneath winter frost, a plant withdraws its sharpest essences into thickened taproots and knotted rhizomes.',
        'Washed in cold spring water and sliced along the grain, valerian and yellow gentian yield bitter draughts prized by apothecaries.',
      ],
      illustrationType: 'botanical-mandrake',
      illustrationCaption: 'FIG. IV · BIFURCATED TAPROOT & BASAL ROSETTE',
    },
    {
      chapterTitle: 'Caput VII · The Copper Alembic',
      subtitle: 'STEAM DISTILLATION OF ESSENTIAL WATERS',
      bodyParagraphs: [
        'To capture the fleeting fragrance of damask rose, lavender spike, and rosemary, fresh blossoms are suspended above simmering rainwater inside a tinned copper still.',
        'As vapour curls through the serpentine condenser coil, scented oil floats like liquid amber atop the floral hydrosol.',
      ],
      illustrationType: 'apothecary-still',
      illustrationCaption: 'PLATE V · ALEMBIC RETORT & SERPENTINE CONDENSER',
    },
    {
      chapterTitle: 'Caput VIII · Bark, Resin & Gum',
      subtitle: 'CINCHONA, MYRRH & WILLOW SALICIN',
      bodyParagraphs: [
        'Not all virtues dwell in tender leaves. Stripped from white willow along riverbanks, bitter inner bark abates ague and joint fever.',
        'Paired with Peruvian cinchona bark, these woodland tannins formed the backbone of nineteenth-century infirmaries.',
      ],
    },
    {
      chapterTitle: 'Caput IX · Soil, Aspect & Humus',
      subtitle: 'NOTES FROM THE CONSERVATORY LEDGER',
      bodyParagraphs: [
        'A plant’s chemistry mirrors the earth beneath its roots: chalky downs sharpen the oils of thyme, while peaty bog nurtures sundew and bog-myrtle.',
        'Our conservatory beds therefore replicate scree, woodland loam, and sandy heath side by side.',
      ],
    },
    {
      chapterTitle: 'Caput X · Anatomy of the Leaf',
      subtitle: 'STOMATA, XYLEM & PALISADE CELLS',
      bodyParagraphs: [
        'Under a compound brass microscope, a humble sage leaf reveals a bustling city of breathing stomata and spiral xylem vessels.',
        'Through those microscopic pores, moisture ascends from rootlet to crown in silent defiance of gravity.',
      ],
    },
    {
      chapterTitle: 'Caput XI · Pressing & Archival Mounting',
      subtitle: 'PRESERVING SPECIMENS FOR POSTERITY',
      bodyParagraphs: [
        'Arrange the specimen naturally on rag paper so both upper and lower leaf surfaces remain visible, then secure woody stems with narrow linen strips.',
        'Inscribe locality, altitude, soil, and collector’s monogram in iron-gall ink at the lower right corner.',
      ],
    },
    {
      chapterTitle: 'Caput XII · Poison & Panacea',
      subtitle: 'THE DOSE DISTINGUISHES THE REMEDY',
      bodyParagraphs: [
        'Between healing balm and mortal venom lies only weight, preparation, and knowledge. Every apothecary apprentice memorizes antidotes before compounding tinctures.',
        'Respect for nature’s potency remains the truest mark of the learned herbalist.',
      ],
    },
    {
      chapterTitle: 'Colophon · Herbarium Seal',
      subtitle: 'EX HERBARIO VETERE · MDCCCLXXII',
      bodyParagraphs: [
        'Bound in forest-green calfskin and stamped with gilded foliage, this volume serves as companion to field walks and winter study alike.',
        'May the garden endure, and its quiet science pass unblemished to future hands.',
      ],
    },
  ],

  'clockwork-and-brass': [
    {
      chapterTitle: 'Prologue · Measure of Mechanical Time',
      subtitle: 'HOROLOGICAL GUILD · 1891',
      bodyParagraphs: [
        'Time flows invisibly like a subterranean river; only brass teeth, tempered hairsprings, and disciplined escapements give it audible cadence.',
        'These chronicles gather workshop drawings, gear-train ratios, and reflections from master horologists of London, Clerkenwell, and Geneva.',
      ],
      marginalia: '“A clock is merely a controlled fall—its genius lies in how gently it resists gravity.”',
      illustrationType: 'clockwork-escapement',
      illustrationCaption: 'PLATE I · GRAHAM DEADBEAT ANCHOR ESCAPEMENT',
    },
    {
      chapterTitle: 'Caput I · From Sundial to Verge',
      subtitle: 'THE EARLIEST WEIGHT-DRIVEN TOWERS',
      bodyParagraphs: [
        'Fourteenth-century cathedral clocks possessed no dials at all; they struck bronze bells to summon abbey prayers through fog and winter dark.',
        'Driven by suspended stone weights and regulated by a swinging foliot bar, their verge-and-crown escapements inaugurated mechanical civilization.',
      ],
    },
    {
      chapterTitle: 'Caput II · The Deadbeat Escapement',
      subtitle: 'GEORGE GRAHAM’S PRECISION ANCHOR',
      bodyParagraphs: [
        'Unlike the recoiling anchor that nudges the escape wheel backward on every beat, Graham’s deadbeat pallet holds the tooth motionless while the pendulum completes its arc.',
        'Friction drops, amplitude steadies, and a well-oiled regulator keeps time within two seconds across an entire month.',
      ],
      illustrationType: 'gear-train',
      illustrationCaption: 'FIG. II · GOING TRAIN, GREAT WHEEL & PINION LEAVES',
    },
    {
      chapterTitle: 'Caput III · Gear Ratios & Epicycloids',
      subtitle: 'CUTTING TEETH FOR SILENT MESH',
      bodyParagraphs: [
        'If clock teeth were cut with straight triangular flanks, wheels would chatter and grind their brass faces to dust.',
        'By shaping each tooth along an epicycloidal curve, power transfers from great wheel to escape pinion with smooth, rolling contact.',
      ],
    },
    {
      chapterTitle: 'Caput IV · Isochronism & the Pendulum',
      subtitle: 'GALILEO, HUYGENS & TEMPERATURE COMPENSATION',
      bodyParagraphs: [
        'A simple brass rod lengthens in July warmth and contracts in January frost, causing a clock to lose or gain precious seconds with every change of weather.',
        'Clever clockmakers countered expansion with mercury-filled bob jars and gridiron rods of alternating steel and brass.',
      ],
      illustrationType: 'pendulum-diagram',
      illustrationCaption: 'PLATE III · HARRISON GRIDIRON COMPENSATED PENDULUM',
    },
    {
      chapterTitle: 'Caput V · Mainsprings & the Fusee',
      subtitle: 'EQUALIZING TORQUE IN PORTABLE WATCHES',
      bodyParagraphs: [
        'A coiled steel mainspring pulls fiercely when freshly wound and weakens as it unwinds toward evening.',
        'By winding a miniature steel chain around a spirally grooved brass cone—the fusee—torque reaching the gear train remains constant from first turn to last.',
      ],
      marginalia: 'Workshop Rule: Never release a mainspring without a brass let-down key.',
    },
    {
      chapterTitle: 'Caput VI · The Marine Chronometer',
      subtitle: 'JOHN HARRISON’S CONQUEST OF LONGITUDE',
      bodyParagraphs: [
        'At sea, pitching decks and tropical humidity defeated ordinary pendulums within an hour.',
        'Harrison’s H4 sea watch, jeweled with diamonds and fitted with a bimetallic curb, crossed the Atlantic losing barely five seconds—unlocking safe oceanic trade.',
      ],
    },
    {
      chapterTitle: 'Caput VII · Inside the Clockmaker’s Bench',
      subtitle: 'LATHES, PIVOT POLISHERS & JEWEL BEARINGS',
      bodyParagraphs: [
        'Beneath a north-facing skylight, the horologist’s oak bench holds staking punches, Jacot pivot burnishers, and watchmakers’ lathes turned by bow or foot treadle.',
        'Synthetic ruby holes pierced with diamond dust reduce pivot wear to near zero.',
      ],
    },
    {
      chapterTitle: 'Caput VIII · Chiming Trains & Carillons',
      subtitle: 'QUARTER-HOUR RACKS & SNAIL CAMS',
      bodyParagraphs: [
        'When the minute hand touches twelve, a lifting piece releases the strike train; a stepped snail cam measures the exact hour while a fan fly governs the tempo of chimes.',
        'Eight nested bronze bells sound Westminster quarters across quiet Victorian drawing rooms.',
      ],
    },
    {
      chapterTitle: 'Caput IX · Mechanical Automata',
      subtitle: 'CAMS, LEVERS & SINGING CLOCKWORK BIRDS',
      bodyParagraphs: [
        'Beyond keeping civic time, eighteenth- and nineteenth-century mechanicians sculpted brass songbirds, writing scribes, and planetary orreries.',
        'Stacked cam wheels translated rotary motion into lifelike flutter of wings and articulated penstrokes.',
      ],
      illustrationType: 'automaton-blueprint',
      illustrationCaption: 'FIG. IV · CAM STACK & ARTICULATED LINKAGE',
    },
    {
      chapterTitle: 'Caput X · Lubrication & Ageing Brass',
      subtitle: 'THE ART OF CLEANING A MOVEMENT',
      bodyParagraphs: [
        'Thickened whale or neat’s-foot oil turns sticky as resin over decades, halting even the stoutest train.',
        'Every five years, each pin is drawn, brass plates bathed in spirits, and fresh oil applied solely with the tip of a fine oiler needle.',
      ],
    },
    {
      chapterTitle: 'Caput XI · Synchronization of Railways',
      subtitle: 'TELEGRAPH TIME BALLS & STANDARD MERIDIANS',
      bodyParagraphs: [
        'Before locomotives linked Bristol to London, every town kept its own solar noon.',
        'Railway telegraphs and Greenwich time balls harmonized island clocks into a single rhythmic pulse.',
      ],
    },
    {
      chapterTitle: 'Caput XII · Perpetual Calendars',
      subtitle: 'LEAP YEARS & LUNAR DIAL GEARS',
      bodyParagraphs: [
        'A fifty-nine-tooth moon wheel advances twice daily to mirror the 29.5-day synodic month.',
        'Four-year Maltese-cross cams quietly slip an extra day into February whenever the leap cycle arrives.',
      ],
    },
    {
      chapterTitle: 'Colophon · Master’s Mark',
      subtitle: 'HOROLOGIUM PERPETUUM · MDCCCXCI',
      bodyParagraphs: [
        'Bound in oxblood morocco with tarnished brass corners, this treatise honours every patient hand that filed a pinion true.',
        'Listen closely in the quiet study: the steady tick is the heartbeat of precision.',
      ],
    },
  ],

  'raven-and-tales': [
    {
      chapterTitle: 'Preface · Midnight in the Library',
      subtitle: 'GOTHIC FOLIOS & NOCTURNAL VERSE · 1845',
      bodyParagraphs: [
        'When the hearth embers sink to deep carmine and rain taps gently against leaded casements, the imagination wanders toward half-forgotten corridors and ancestral archives.',
        'Gathered within these espresso-black boards are original gothic tales, candlelit verses, and meditations on memory and shadow.',
      ],
      marginalia: '“Shadows lengthen fastest when only one taper remains lit upon the desk.”',
      illustrationType: 'raven-arch',
      illustrationCaption: 'PLATE I · THE ARCHWAY WATCHER AT MIDNIGHT',
    },
    {
      chapterTitle: 'I · The Raven Upon the Bust',
      subtitle: 'CANTO THE FIRST',
      bodyParagraphs: [
        'Once upon a midnight dreary, while I pondered, weak and weary, over many a quaint and curious volume of forgotten lore—while I nodded, nearly napping, suddenly there came a tapping, as of some one gently rapping, rapping at my chamber door.',
        'Ah, distinctly I remember it was in the bleak December; and each separate dying ember wrought its ghost upon the floor.',
      ],
    },
    {
      chapterTitle: 'II · Velvet Curtains & Purple Dread',
      subtitle: 'CANTO THE SECOND',
      bodyParagraphs: [
        'And the silken, sad, uncertain rustling of each purple curtain thrilled me—filled me with fantastic terrors never felt before; so that now, to still the beating of my heart, I stood repeating: “’Tis some visitor entreating entrance at my chamber door.”',
        'Deep into that darkness peering, long I stood there wondering, fearing, doubting, dreaming dreams no mortal ever dared to dream before.',
      ],
      illustrationType: 'candle-skull',
      illustrationCaption: 'FIG. II · TALLOW TAPER & STUDY VANITAS',
    },
    {
      chapterTitle: 'III · The Stately Bird of Yore',
      subtitle: 'CANTO THE THIRD',
      bodyParagraphs: [
        'Open here I flung the shutter, when, with many a flirt and flutter, in there stepped a stately Raven of the saintly days of yore.',
        'Not the least obeisance made he; not a minute stopped or stayed he; but, with mien of lord or lady, perched above my chamber door—perched upon a bust of Pallas just above my chamber door.',
      ],
    },
    {
      chapterTitle: 'IV · Tale: The Bell-Founder’s Ledger',
      subtitle: 'AN ORIGINAL ARCHIVAL FRAGMENT',
      bodyParagraphs: [
        'In the lower crypt of St. Jude’s-by-the-Marsh stood seven bronze bells cast during the winter of 1798, each inscribed with a single Latin verb of parting.',
        'The sexton swore that whenever fog rolled inland from the estuary, the seventh bell hummed without rope or clapper, answering footsteps on the gravel path above.',
      ],
    },
    {
      chapterTitle: 'V · The Seventh Tone',
      subtitle: 'CONTINUATION OF THE CHRONICLE',
      bodyParagraphs: [
        'When young Ambrose unlocked the vestry ledger, he found every page blank save the final folio, where an older hand had recorded the exact minute of each winter fog for forty years.',
        'Between the columns of ink lay a pressed sprig of yew and a brass tuning fork tuned a half-tone below C.',
      ],
      illustrationType: 'manor-moon',
      illustrationCaption: 'PLATE III · ESTUARY ABBEY UNDER WANING MOON',
    },
    {
      chapterTitle: 'VI · Verse: Elegy for a Locked Wing',
      subtitle: 'STANZAS WRITTEN IN NOVEMBER',
      bodyParagraphs: [
        'The iron key sleeps cold within the drawer, while ivy knots the tall conservatory pane; no footstep wakes the dusty cedar floor, nor lantern climbs the turret stair again.',
        'Yet mirrors keep the posture of the flame long after guests have vanished down the lane, and portraits guard an unforgotten name against the silver drumming of the rain.',
      ],
    },
    {
      chapterTitle: 'VII · Tale: The Clock of Ashwood Hall',
      subtitle: 'CONCERNING THE THIRTEENTH STROKE',
      bodyParagraphs: [
        'Lady Eleanor’s grandfather clock in the gallery lacked a chime wheel altogether, or so the village joiner insisted when he oiled its weights.',
        'Yet every November on the eve of All Souls, guests seated below the oak gallery counted twelve deliberate strikes—and then, after a breathless pause, a thirteenth softer chime.',
      ],
      marginalia: 'Note by the Compiler: Confirmed in the Ashwood steward’s diary, 1831.',
    },
    {
      chapterTitle: 'VIII · Reflections in Tarnished Silver',
      subtitle: 'ESSAY ON ATMOSPHERIC PROSE',
      bodyParagraphs: [
        'True gothic terror seldom springs from monsters in the street; it rises from silence inside familiar rooms, from an unlocked cabinet, or from a sentence broken mid-thought.',
        'What the candlelight leaves unilluminated becomes infinitely larger than what it reveals.',
      ],
      illustrationType: 'quill-parchment',
      illustrationCaption: 'FIG. IV · IRON-GALL QUILL & SEALING WAX',
    },
    {
      chapterTitle: 'IX · Tale: The Cartographer’s Winter',
      subtitle: 'A SEA-COAST SKETCH',
      bodyParagraphs: [
        'Three winters before the lighthouse was raised upon Blackwater Spit, old Master Fenwick drew charts by whale-oil lamp in a room whose north window overlooked nothing but foam.',
        'One night he inked an island half a league beyond the reef—and woke at dawn to find salt spray dried across the parchment where no wind could have entered.',
      ],
    },
    {
      chapterTitle: 'X · The Unmapped Shoal',
      subtitle: 'CONCLUSION OF THE SKETCH',
      bodyParagraphs: [
        'Captains who sailed past Blackwater in calm July weather found only four fathoms of clear green water above sunken slate.',
        'Yet on Fenwick’s chart, drawn with iron-gall precision, the phantom headland remains marked: “Here bells are heard in fog.”',
      ],
    },
    {
      chapterTitle: 'XI · Nocturne in Sepia',
      subtitle: 'PROSE POEM',
      bodyParagraphs: [
        'A library at two in the morning is a quiet harbour where centuries anchor side by side. Leather spines absorb the tick of the clock and return only the scent of cedar and rag paper.',
        'To read by a single lamp is to converse across vanished winters with minds who trusted ink to outlive stone.',
      ],
    },
    {
      chapterTitle: 'XII · The Lamp Burns Low',
      subtitle: 'CLOSING MEDITATION',
      bodyParagraphs: [
        'Draw the crimson ribbon gently between the leaves before the brass snuffer descends upon the wick.',
        'Tomorrow evening the study door will open once more, and every tale shall wait patiently where you left it.',
      ],
    },
    {
      chapterTitle: 'Colophon · Ex Libris Noctis',
      subtitle: 'FINIS · MDCCCXLV',
      bodyParagraphs: [
        'Set in old-style serif and bound in espresso morocco with gilded raven crest for private reading rooms.',
        'Keep well the silence of the archive.',
      ],
    },
  ],
};
