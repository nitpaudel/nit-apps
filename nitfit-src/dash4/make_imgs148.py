# 14.8: body pictures for the cards you can add in Customize Dashboard (muscles and body measurements).
# Same framing, fade and look as the Lats and Side Delts cards. Run from nitfit-src.
src = open('dash4/make_imgs.py').read(); exec(src[:src.index('# same framing')])
UP = (250, 0, 1250, 1560)          # head to hips, like the Lats card
LO = (250, 1180, 1250, 2740)       # hips to shins, for leg muscles
CV = (250, 1500, 1250, 3060)       # knees to feet, for calves
cards = {
  'chest': ('front', ['Upper Chest', 'Mid Chest', 'Lower Chest'], UP), 'biceps': ('front', ['Biceps'], UP),
  'triceps': ('back', ['Triceps'], UP), 'frontdelts': ('front', ['Front Delts'], UP), 'reardelts': ('back', ['Rear Delts'], UP),
  'upperback': ('back', ['Upper Back'], UP), 'traps': ('back', ['Traps'], UP), 'abs': ('front', ['Abs'], UP),
  'forearms': ('front', ['Forearms'], UP), 'quads': ('front', ['Quads'], LO), 'hams': ('back', ['Hamstrings'], LO),
  'glutes': ('back', ['Glutes'], LO), 'calves': ('back', ['Outer Calf', 'Inner Calf'], CV),
  # body measurements
  'waist': ('front', ['Abs', 'Obliques'], UP), 'arms': ('front', ['Biceps', 'Forearms'], UP),
  'shoulders': ('front', ['Front Delts', 'Side Delts'], UP), 'thighs': ('front', ['Quads', 'Adductors'], LO), 'neck': ('front', ['Neck'], UP),
}
for k, (v, m, cr) in cards.items(): make(v, m, cr, 200, 'c-%s.webp' % k)
