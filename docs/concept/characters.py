# Concept characters, drawn as SVG. viewBox 0 0 200 200.
def svg(body, size, defs=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 200 200"><defs>{defs}</defs>{body}</svg>'

def eyes(cx1, cx2, cy, mood, r=13, iris='#3A2622'):
    if mood == 'cheer':
        return (f'<path d="M{cx1-11} {cy+2} Q{cx1} {cy-11} {cx1+11} {cy+2}" stroke="{iris}" stroke-width="5.5" fill="none" stroke-linecap="round"/>'
                f'<path d="M{cx2-11} {cy+2} Q{cx2} {cy-11} {cx2+11} {cy+2}" stroke="{iris}" stroke-width="5.5" fill="none" stroke-linecap="round"/>')
    if mood == 'sleepy':
        return (f'<path d="M{cx1-11} {cy} Q{cx1} {cy+8} {cx1+11} {cy}" stroke="{iris}" stroke-width="5" fill="none" stroke-linecap="round"/>'
                f'<path d="M{cx2-11} {cy} Q{cx2} {cy+8} {cx2+11} {cy}" stroke="{iris}" stroke-width="5" fill="none" stroke-linecap="round"/>')
    dy = -3 if mood == 'think' else 0
    dx = 3 if mood == 'think' else 0
    out = ''
    for cx in (cx1, cx2):
        out += (f'<ellipse cx="{cx}" cy="{cy}" rx="{r*0.85}" ry="{r}" fill="url(#iris)"/>'
                f'<ellipse cx="{cx+dx-3}" cy="{cy+dy-5}" rx="{r*0.36}" ry="{r*0.42}" fill="#fff"/>'
                f'<circle cx="{cx+dx+4}" cy="{cy+dy+5}" r="{r*0.17}" fill="#fff" opacity=".9"/>')
    if mood == 'sad':
        out += (f'<path d="M{cx1-12} {cy-19} L{cx1+8} {cy-24}" stroke="#7A4E3A" stroke-width="4" stroke-linecap="round"/>'
                f'<path d="M{cx2+12} {cy-19} L{cx2-8} {cy-24}" stroke="#7A4E3A" stroke-width="4" stroke-linecap="round"/>'
                f'<path d="M{cx1-9} {cy+13} q-3 8 0 12 q3 -4 0 -12Z" fill="#8FD3FF"/>')
    return out

IRIS = '<radialGradient id="iris" cx="45%" cy="35%" r="75%"><stop offset="0" stop-color="#6B4A3F"/><stop offset=".55" stop-color="#3A2622"/><stop offset="1" stop-color="#1F1412"/></radialGradient>'

def minou(mood='happy', size=200):
    defs = IRIS + '''
    <radialGradient id="fur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#FFFBF5"/><stop offset=".7" stop-color="#FFEBD6"/><stop offset="1" stop-color="#F6D3B0"/></radialGradient>
    <linearGradient id="ginger" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB46B"/><stop offset="1" stop-color="#F28C38"/></linearGradient>
    <linearGradient id="scarf" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4C6FFF"/><stop offset="1" stop-color="#3552D9"/></linearGradient>'''
    paws_up = mood == 'cheer'
    b = '<ellipse cx="100" cy="188" rx="52" ry="7" fill="#1E2A4A" opacity=".08"/>'
    # tail
    b += '<path d="M138 160 C176 160 182 122 166 108" stroke="url(#ginger)" stroke-width="15" fill="none" stroke-linecap="round"/>'
    b += '<path d="M170 116 C168 111 166 109 164 107" stroke="#FFF4E6" stroke-width="15" fill="none" stroke-linecap="round"/>'
    # body
    b += '<path d="M58 150 C58 118 76 104 100 104 C124 104 142 118 142 150 C142 172 126 184 100 184 C74 184 58 172 58 150Z" fill="url(#fur)" stroke="#EBCBAA" stroke-width="2.5"/>'
    b += '<ellipse cx="100" cy="156" rx="24" ry="20" fill="#FFFFFF" opacity=".75"/>'
    # feet
    b += '<ellipse cx="80" cy="182" rx="14" ry="8" fill="#FFF7EE"/><ellipse cx="120" cy="182" rx="14" ry="8" fill="#FFF7EE"/>'
    b += '<path d="M76 181v3M82 181v3M116 181v3M122 181v3" stroke="#E8C4A0" stroke-width="2" stroke-linecap="round"/>'
    # ears
    b += '<path d="M44 62 C40 34 48 20 56 18 C66 18 78 36 84 50Z" fill="url(#ginger)"/>'
    b += '<path d="M52 54 C50 38 54 29 58 28 C63 29 70 40 74 48Z" fill="#FFB8C6"/>'
    b += '<path d="M156 62 C160 34 152 20 144 18 C134 18 122 36 116 50Z" fill="#FFF1E2"/>'
    b += '<path d="M148 54 C150 38 146 29 142 28 C137 29 130 40 126 48Z" fill="#FFB8C6"/>'
    # head (big, round)
    b += '<path d="M100 34 C146 34 170 58 170 88 C170 118 142 134 100 134 C58 134 30 118 30 88 C30 58 54 34 100 34Z" fill="url(#fur)" stroke="#EBCBAA" stroke-width="2.5"/>'
    # ginger patch over left eye + forehead stripes
    b += '<path d="M40 70 C46 48 70 38 88 42 C84 56 76 64 72 80 C66 96 50 100 38 94 C34 86 36 78 40 70Z" fill="url(#ginger)" opacity=".95"/>'
    b += '<path d="M100 38 v12 M90 40 l2 10 M110 40 l-2 10" stroke="#F4A259" stroke-width="4.5" stroke-linecap="round"/>'
    # cheeks
    b += '<ellipse cx="56" cy="104" rx="11" ry="7" fill="#FF9FB3" opacity=".55"/><ellipse cx="144" cy="104" rx="11" ry="7" fill="#FF9FB3" opacity=".55"/>'
    # eyes
    b += eyes(70, 130, 88, mood)
    # nose + mouth
    b += '<path d="M94 101 Q100 97 106 101 Q103 107 100 108 Q97 107 94 101Z" fill="#FF8FA6"/>'
    if mood in ('happy', 'cheer'):
        b += '<path d="M88 110 Q94 118 100 110 Q106 118 112 110" stroke="#7A4E3A" stroke-width="3" fill="none" stroke-linecap="round"/>'
        b += '<path d="M93 113 Q100 126 107 113 Q100 117 93 113Z" fill="#E8546E"/>' if mood == 'cheer' else ''
    elif mood == 'sad':
        b += '<path d="M90 117 Q100 109 110 117" stroke="#7A4E3A" stroke-width="3" fill="none" stroke-linecap="round"/>'
    elif mood == 'think':
        b += '<path d="M93 114 Q100 112 108 115" stroke="#7A4E3A" stroke-width="3" fill="none" stroke-linecap="round"/>'
    else:
        b += '<ellipse cx="100" cy="115" rx="3.5" ry="4.5" fill="#7A4E3A"/>'
    # whiskers
    b += '<path d="M38 100 L18 96 M38 106 L20 110 M162 100 L182 96 M162 106 L180 110" stroke="#D9B79A" stroke-width="2.2" stroke-linecap="round"/>'
    # scarf
    b += '<path d="M62 128 C80 140 120 140 138 128 C140 134 140 138 138 142 C120 152 80 152 62 142 C60 138 60 133 62 128Z" fill="url(#scarf)"/>'
    b += '<path d="M116 142 l10 26 l-14 -3 l-6 -22Z" fill="url(#scarf)"/>'
    b += '<path d="M70 136 h6 M88 140 h6 M106 140 h6 M124 136 h6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>'
    # paws
    if paws_up:
        b += '<path d="M66 140 L48 120 M134 140 L152 120" stroke="#FFEBD6" stroke-width="16" stroke-linecap="round"/>'
        b += '<ellipse cx="48" cy="118" rx="12" ry="14" fill="#FFF7EE" transform="rotate(-25 48 118)"/><ellipse cx="152" cy="118" rx="12" ry="14" fill="#FFF7EE" transform="rotate(25 152 118)"/>'
        b += '<circle cx="46" cy="114" r="3" fill="#FFB8C6"/><circle cx="154" cy="114" r="3" fill="#FFB8C6"/>'
    elif mood == 'think':
        b += '<ellipse cx="114" cy="126" rx="11" ry="10" fill="#FFF7EE"/><ellipse cx="78" cy="164" rx="12" ry="10" fill="#FFF7EE"/>'
    else:
        b += '<ellipse cx="82" cy="164" rx="12" ry="10" fill="#FFF7EE"/><ellipse cx="118" cy="164" rx="12" ry="10" fill="#FFF7EE"/>'
        b += '<path d="M78 167v3M86 167v3M114 167v3M122 167v3" stroke="#E8C4A0" stroke-width="2" stroke-linecap="round"/>'
    if mood == 'sleepy':
        b += '<text x="156" y="40" font-family="Fredoka" font-weight="600" font-size="22" fill="#8C9BC4">z</text><text x="170" y="24" font-family="Fredoka" font-weight="600" font-size="16" fill="#8C9BC4">z</text>'
    return svg(b, size, defs)

def face_common(mood, cx1, cx2, cy, mouth_y, ink='#4A2E22'):
    b = eyes(cx1, cx2, cy, mood, r=11)
    if mood in ('happy','cheer'):
        b += f'<path d="M{100-9} {mouth_y} Q100 {mouth_y+10} {100+9} {mouth_y}" stroke="{ink}" stroke-width="3.2" fill="{"#E8546E" if mood=="cheer" else "none"}" stroke-linecap="round"/>'
    elif mood == 'sad':
        b += f'<path d="M{100-8} {mouth_y+6} Q100 {mouth_y-2} {100+8} {mouth_y+6}" stroke="{ink}" stroke-width="3.2" fill="none" stroke-linecap="round"/>'
    else:
        b += f'<path d="M{100-6} {mouth_y+3} h12" stroke="{ink}" stroke-width="3.2" stroke-linecap="round"/>'
    return b

def noisette(mood='happy', size=200):
    """Hedgehog barista at the cafe."""
    defs = IRIS + '''<linearGradient id="spk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9A6A4A"/><stop offset="1" stop-color="#6E4630"/></linearGradient>
    <radialGradient id="hface" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#FFF6EA"/><stop offset="1" stop-color="#F3DCC0"/></radialGradient>'''
    b = '<ellipse cx="100" cy="188" rx="50" ry="7" fill="#1E2A4A" opacity=".08"/>'
    spikes = ''.join(f'<path d="M{100+80*__import__("math").cos(a)} {100+74*__import__("math").sin(a)} L{100+58*__import__("math").cos(a-0.22)} {100+52*__import__("math").sin(a-0.22)} L{100+58*__import__("math").cos(a+0.22)} {100+52*__import__("math").sin(a+0.22)}Z" fill="url(#spk)"/>' for a in [ -3.0+i*0.3 for i in range(21)])
    b += spikes
    b += '<ellipse cx="100" cy="102" rx="66" ry="62" fill="url(#spk)"/>'
    b += '<path d="M60 176 C56 140 70 122 100 122 C130 122 144 140 140 176Z" fill="url(#hface)" stroke="#E2C29E" stroke-width="2.5"/>'
    b += '<path d="M76 140 h48 v36 h-48Z" fill="#2F9E6E"/><path d="M76 140 h48" stroke="#25805A" stroke-width="3"/><circle cx="100" cy="156" r="5" fill="#FFF6EA" opacity=".8"/>'
    b += '<path d="M48 104 C48 70 72 54 100 54 C128 54 152 70 152 104 C152 130 128 142 100 142 C72 142 48 130 48 104Z" fill="url(#hface)" stroke="#E2C29E" stroke-width="2.5"/>'
    b += '<path d="M62 64 C74 50 88 48 100 52 C92 60 80 62 70 72Z" fill="url(#spk)"/><path d="M138 64 C126 50 112 48 100 52 C108 60 120 62 130 72Z" fill="url(#spk)"/>'
    b += '<circle cx="56" cy="62" r="11" fill="#8A5C3E"/><circle cx="56" cy="62" r="6" fill="#F7B7A3"/><circle cx="144" cy="62" r="11" fill="#8A5C3E"/><circle cx="144" cy="62" r="6" fill="#F7B7A3"/>'
    b += '<ellipse cx="66" cy="116" rx="9" ry="6" fill="#FF9FB3" opacity=".55"/><ellipse cx="134" cy="116" rx="9" ry="6" fill="#FF9FB3" opacity=".55"/>'
    b += '<ellipse cx="100" cy="112" rx="8" ry="6" fill="#3A2622"/><ellipse cx="98" cy="110" rx="2.5" ry="1.6" fill="#fff" opacity=".7"/>'
    b += face_common(mood, 78, 122, 98, 121)
    # cup in paws
    b += '<path d="M118 150 h26 l-3 22 h-20Z" fill="#FFFFFF" stroke="#E2C29E" stroke-width="2"/><path d="M144 156 q9 0 8 7 q-1 6 -9 5" stroke="#E2C29E" stroke-width="3" fill="none"/><path d="M118 156 h26" stroke="#C98B5B" stroke-width="4"/>'
    b += '<path d="M126 144 q-4 -6 0 -12 M134 144 q-4 -6 0 -12" stroke="#C9B8A8" stroke-width="2.5" fill="none" stroke-linecap="round"/>'
    b += '<ellipse cx="116" cy="164" rx="9" ry="8" fill="#FFF6EA" stroke="#E2C29E" stroke-width="2"/>'
    return svg(b, size, defs)

def basile(mood='happy', size=200):
    """Bear baker at the boulangerie."""
    defs = IRIS + '''<radialGradient id="bfur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#D49A6A"/><stop offset="1" stop-color="#A86B43"/></radialGradient>'''
    b = '<ellipse cx="100" cy="188" rx="54" ry="7" fill="#1E2A4A" opacity=".08"/>'
    b += '<path d="M56 180 C52 140 70 118 100 118 C130 118 148 140 144 180Z" fill="url(#bfur)"/>'
    b += '<path d="M70 132 C80 126 120 126 130 132 L134 180 H66Z" fill="#FFFFFF" stroke="#E7E1DA" stroke-width="2"/><path d="M84 150 h32" stroke="#E7E1DA" stroke-width="2.5"/>'
    b += '<circle cx="56" cy="62" r="18" fill="url(#bfur)"/><circle cx="56" cy="62" r="9" fill="#F2C1A0"/><circle cx="144" cy="62" r="18" fill="url(#bfur)"/><circle cx="144" cy="62" r="9" fill="#F2C1A0"/>'
    b += '<path d="M100 44 C140 44 160 68 160 96 C160 124 134 138 100 138 C66 138 40 124 40 96 C40 68 60 44 100 44Z" fill="url(#bfur)" stroke="#94603C" stroke-width="2"/>'
    # chef hat
    b += '<path d="M66 54 C56 30 80 16 92 26 C98 10 122 12 124 28 C140 20 152 40 136 54 L134 64 H68Z" fill="#FFFFFF" stroke="#E7E1DA" stroke-width="2.5"/><path d="M68 58 H134" stroke="#E7E1DA" stroke-width="2.5"/>'
    b += '<ellipse cx="100" cy="114" rx="26" ry="19" fill="#F2D3B6"/>'
    b += '<ellipse cx="100" cy="106" rx="9" ry="6.5" fill="#3A2622"/><ellipse cx="97" cy="104" rx="3" ry="1.8" fill="#fff" opacity=".7"/>'
    b += '<ellipse cx="62" cy="112" rx="9" ry="6" fill="#FF8FA0" opacity=".5"/><ellipse cx="138" cy="112" rx="9" ry="6" fill="#FF8FA0" opacity=".5"/>'
    b += face_common(mood, 76, 124, 90, 118)
    # baguette
    b += '<path d="M40 176 L132 128 C140 124 146 132 138 138 L48 186 C40 190 34 180 40 176Z" fill="#E9A84F" stroke="#C9832F" stroke-width="2"/>'
    b += '<path d="M62 166 l8 2 M80 156 l8 2 M98 146 l8 2 M116 136 l8 2" stroke="#C9832F" stroke-width="3" stroke-linecap="round"/>'
    return svg(b, size, defs)

def plume(mood='happy', size=200):
    """Pigeon station guard at the gare."""
    defs = IRIS + '''<radialGradient id="pfur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#C9CCE8"/><stop offset="1" stop-color="#9196C4"/></radialGradient>
    <linearGradient id="neck" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ED6B6"/><stop offset="1" stop-color="#9C7CE8"/></linearGradient>'''
    b = '<ellipse cx="100" cy="188" rx="48" ry="7" fill="#1E2A4A" opacity=".08"/>'
    b += '<path d="M86 176 v10 M114 176 v10" stroke="#F08A7E" stroke-width="5" stroke-linecap="round"/><path d="M78 186 h16 M106 186 h16" stroke="#F08A7E" stroke-width="5" stroke-linecap="round"/>'
    b += '<path d="M100 40 C146 40 162 80 160 116 C158 156 134 180 100 180 C66 180 42 156 40 116 C38 80 54 40 100 40Z" fill="url(#pfur)" stroke="#8187B8" stroke-width="2"/>'
    b += '<path d="M52 128 C64 120 136 120 148 128 C144 140 56 140 52 128Z" fill="url(#neck)" opacity=".85"/>'
    b += '<ellipse cx="100" cy="152" rx="30" ry="22" fill="#E3E5F6"/>'
    b += '<path d="M42 120 C24 130 26 156 44 164 C52 150 52 134 42 120Z" fill="#8187B8"/><path d="M158 120 C176 130 174 156 156 164 C148 150 148 134 158 120Z" fill="#8187B8"/>'
    # cap
    b += '<path d="M62 56 C70 34 130 34 138 56 L136 64 H64Z" fill="#26346E"/><path d="M58 64 H142 C144 70 140 72 134 72 H66 C60 72 56 70 58 64Z" fill="#1B2552"/><circle cx="100" cy="50" r="5" fill="#FFC94D"/>'
    b += '<path d="M92 104 L100 118 L108 104 Q100 98 92 104Z" fill="#F7B044"/>'
    b += '<ellipse cx="66" cy="110" rx="9" ry="6" fill="#FF9FB3" opacity=".5"/><ellipse cx="134" cy="110" rx="9" ry="6" fill="#FF9FB3" opacity=".5"/>'
    b += eyes(76, 124, 92, mood, r=11)
    return svg(b, size, defs)
