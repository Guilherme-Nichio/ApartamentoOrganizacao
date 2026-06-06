import {
  IconSofa, IconKitchen, IconBed, IconBath, IconRoller, IconBrick, IconBulb, IconBox,
} from './Icons'

const MAP = [
  { test: /sala|estar|\btv\b|living/i, Icon: IconSofa },
  { test: /cozinha|gourmet|copa/i, Icon: IconKitchen },
  { test: /quarto|dormit|cama|suíte|suite/i, Icon: IconBed },
  { test: /banh|lavabo|chuveiro/i, Icon: IconBath },
  { test: /reforma|pintura|piso|tinta/i, Icon: IconRoller },
  { test: /constru|obra|cimento|argamassa/i, Icon: IconBrick },
  { test: /el[eé]tric|ilumin|l[aâ]mpada/i, Icon: IconBulb },
]

function pick(category = '') {
  for (const m of MAP) if (m.test.test(category)) return m.Icon
  return IconBox
}

// Azulejo decorativo usado quando o item não tem foto.
export default function CategoryGlyph({ category, size = 44 }) {
  const Icon = pick(category)
  return (
    <div className="glyph">
      <Icon size={size} />
    </div>
  )
}
