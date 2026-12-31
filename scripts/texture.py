# /// script
# dependencies = ["pillow"]
# ///
"""Draw the Cursor Christmas sprite sheet on integer grids. Run with uv run scripts/texture.py."""
from math import hypot
from pathlib import Path
from random import Random

from PIL import Image, ImageColor, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
SHEET = (420, 576)
POSE = (28, 32)
# One character per pixel, from outline to highlight in each color ramp.
COLORS = {
    "#": "1b203a", "k": "303354", "s": "51679e", "b": "85b5e5",
    "c": "bcdef9", "i": "e3f6ff", "w": "fffef4",
    "m": "7a1d47", "r": "bc2544", "R": "f23b4b", "p": "ff7974", "P": "ffb7a4",
    "o": "b64f1e", "O": "fa842c", "a": "ffb52e", "y": "ffe360", "Y": "fff6ac",
    "d": "103e46", "g": "096454", "G": "129161", "t": "40c37a", "l": "91ed94",
    "u": "76504d", "v": "bc7545", "A": "58e5fc", "B": "357dd2",
}
PALETTE = {key: ImageColor.getrgb("#" + value) + (255,) for key, value in COLORS.items()}


def stamp(image, x, y, *rows, swap=None):
    """Paste a small pixel drawing. Dots leave the previous layer untouched."""
    for dy, row in enumerate(rows):
        for dx, key in enumerate(row):
            if key != ".":
                color = swap.get(key, key) if swap else key
                image.putpixel((x + dx, y + dy), PALETTE[color])


def place(sheet, tile, x, y, scale):
    w, h = tile.size
    sheet.paste(tile.resize((w * scale, h * scale), Image.Resampling.NEAREST), (x, y))


def sparkle(image, x, y, color="y"):
    stamp(image, x - 1, y - 1, ".y.", "ywy", ".y.", swap={"y": color})


def snow_base(image):
    stamp(image, 1, 27,
          ".....ssssssssssssssss.....",
          "..sssiwwwwwwwwwwwwwwisss..",
          ".swwwwwiiicccccciiwwwwwws.",
          "..bbccciiiiiiiccccccbbbs..",
          "....ssssssssssssssssss....")


def heart(image, x, y):
    stamp(image, x, y, ".R.R.", "RpRRR", "rRRRr", ".rRr.", "..m..")


def star(image, x, y, bright=False):
    stamp(image, x - 4, y - 4,
          "....o....",
          "...oyo...",
          "...oYo...",
          "oooYwYooo",
          ".ayYwYya.",
          "..ayYya..",
          "..oyayo..",
          "..ao.oa..",
          ".o.....o.", swap={"o": "a", "a": "y", "y": "Y", "Y": "w"} if bright else None)


def snowball(image, x, y):
    stamp(image, x - 2, y - 2, ".sbs.", "bwwws", "swiib", "sbccs", ".ssb.")


def snowman(frame=0, pose="idle"):
    image = Image.new("RGBA", POSE)
    snow_base(image)
    # Twigs are behind the body. The left hand waves from a fixed shoulder.
    arm = [(3, 18), (3, 16), (4, 15), (5, 14), (6, 13)][frame]
    draw = ImageDraw.Draw(image)
    for (x, y), shoulder in [(arm, (9, 22)), ((24, 16), (18, 22))]:
        for color, width in [("u", 2), ("v", 1)]:
            draw.line((shoulder, (x, y)), PALETTE[color], width)
        stamp(image, x - 2, y - 2, "..v..", "v.v.v", ".uvu.", "..u..")
    stamp(image, 5, 18,
          "....##########....",
          "...#ciiiiwwwwc#...",
          "..#ciwwwwwwwwic#..",
          ".#ciwwwwwwwwwwic#.",
          ".#iwwwwwwwwwwwic#.",
          "#ciwwwwwwwwwwwicb#",
          "#ciwwwwwwwwwwwicb#",
          "#bciiwwwwwwwwiccb#",
          ".sbciiiiwwwiiicbs.",
          ".#bbcciiiiiiicbb#.",
          "..#sbbbccccbbbs#..",
          "....##########....")
    for y in (22, 26):
        stamp(image, 15, y, "s#", "##")
    shift = 1 if frame >= 3 else 0
    # Compact hat, a pompom and a folded white brim.
    stamp(image, 3 + shift, 1,
          ".......######......",
          ".....##ppRRRR##....",
          "....#ppRRRRRRRr#...",
          "...#pRRRRRRRRRrr#..",
          "..#pRRrmRRRRRrrr#..",
          "..#RRrm#rRRrrrrrm#.",
          ".#Rrm#..##mmmmmmm#.",
          ".#mm#..##bbbccccc##",
          "..##..#ciwwwwwwwwic#",
          "......#wiwwwwwwwwib#",
          ".......#bcccccccbbs#",
          "........##########.")
    stamp(image, 2 + shift, 7, ".ss.", "swwb", "bwic", ".bs.")
    stamp(image, 8, 11,
          "..scccccccccs..",
          ".siwwwwwwwwic#.",
          "#ciwwwwwwwwwib#",
          "#ciwwwwwwwwwib#",
          "#ciwwwwwwwwicb#",
          ".sciwwwwwwiic#.",
          ".#bciiiiiiccbs.",
          "..#sbbccccbs#..",
          "....#######....")
    stamp(image, 10, 15, "PP.......PP")
    if pose == "love":
        heart(image, 11, 12)
        heart(image, 17, 12)
        heart(image, 22, 3)
        stamp(image, 23, 9, "R.R", "rRr", ".m.")
        star(image, 15, 5, True)
    elif pose == "throw":
        stamp(image, 12, 13, ".#.....#.", "#.#...#.#")
        snowball(image, 24, 12)
    else:
        stamp(image, 18, 13, "##", "##")
        if frame >= 3:
            stamp(image, 11, 13, ".#.", "#.#")
        else:
            stamp(image, 12, 13, "##", "##")
    stamp(image, 16, 14, "Oa", "oOa")
    stamp(image, 14, 16, "#...#", ".###.")
    # Red scarf with a gold woven stripe and two loose ends.
    stamp(image, 7, 17,
          ".###........##.",
          "#pRRaRR####RRr#",
          "#RRRarRRRRRaRr#",
          ".#rrormrrrrorm#",
          "..####mmmm####.",
          "......####....")
    stamp(image, 5, 19,
          "...#RpR#",
          "..#pRRr#",
          ".#pRRr#.",
          ".#Rarr#.",
          "#RRay#..",
          "#rrrr#..",
          ".m.m....")
    return image


def gift(image, x, y, wrap):
    stamp(image, x, y,
          "..a.a..",
          ".a.y.a.",
          "#ppYRR#",
          "#rrarr#",
          "#pRyRr#",
          "#RRyrm#",
          "#######", swap=wrap)


def tree(frame=0, pose="idle"):
    image = Image.new("RGBA", POSE)
    snow_base(image)
    stamp(image, 11, 22, "######", "#vvuu#", "#vvuuk", "#uvuuk", "#uvuuk", "#uukkk", "######")
    stamp(image, 1, 5,
          "............##............",
          "...........#tt#...........",
          "..........#lttG#..........",
          ".........#lttGGg#.........",
          ".........#ttGGGg#.........",
          "........#ltGGGggd#........",
          ".......#tGGgGGgggd#.......",
          "......#wwiGGGGggciw#......",
          "......#cbwwicciiwcb#......",
          ".......##gcbwwcbg##.......",
          ".......#ttGgggggGgd#......",
          "......#ttGGGgGGGgggd#.....",
          ".....#ttGgGGGGggggggd#....",
          "....#wwiGGggGGggggciww#...",
          "....#cbwwicGGggciwwccb#...",
          ".....##gbcwwwwwccbg##.....",
          ".....#tGggbcbbcggGggd#....",
          "....#ttGGGGggggGgggggd#...",
          "...#ttGGggGGGgGGGGggggd#..",
          "..#tGGGgGGGGgggggggggggd#.",
          ".#wwiGGGgGGGggggggggciww#.",
          ".#bcwwwwicggggggiwwwccbb#.",
          "..##bbbbcwwwwwwwcbbb####..",
          "....####dbbbbbbbd####.....",
          "........#########.........")
    # Gold tinsel drapes between the branch tips.
    stamp(image, 10, 10, "a.......a", ".ya...ay.", "...aya...")
    stamp(image, 8, 15, "a.........a.", ".ay.....ya..", "...ayaya....")
    stamp(image, 5, 21, "a...............a", ".ya...........ay.", "...aya.....aya...", "......ayaya......")
    for x, y in ((12, 9), (16, 11), (11, 16), (18, 17), (8, 22), (15, 22), (21, 23)):
        stamp(image, x, y, "pR", "Rm")
    lamps = [(14, 10), (10, 12), (16, 15), (9, 17), (15, 18), (19, 21), (11, 22), (17, 24)]
    for i, (x, y) in enumerate(lamps):
        if pose == "throw" or (pose == "lit" and (i + frame) % 4 < 2):
            sparkle(image, x, y, "Y" if i % 2 else "y")
        else:
            stamp(image, x, y, "Y" if i % 2 else "A")
    star(image, 14, 5, pose == "throw" or frame >= 2)
    if pose == "snow":
        stamp(image, 8, 10, "...www...ww.", ".wwwwwwwwwww", "wwicwwwwciiw", "icb.ccicb.bc")
        stamp(image, 6, 16, "..ww..ww....w...", ".wwwwwwwwwwwwiw.", "wwciwwwwiwwicwww", "bc.bcciccbb..bcb")
        stamp(image, 3, 22, "..www....ww......www..", ".wwwwwwwwwwwwwwwwwwww.", "wwicbwwwwiwcwwwwwciwww", "ibb..cciiiic.bccbb..cb")
        for x, y in [(5, 10), (20, 6), (22, 12), (3, 16), (24, 17)]:
            stamp(image, x, y, "w", "b")
    elif pose == "throw":
        for x, y in [(6, 6), (22, 6), (7, 13), (21, 13)]:
            sparkle(image, x, y)
    else:
        sparkle(image, 6, 10 - (frame // 2), "Y")
        sparkle(image, 21, 8 + (frame // 2), "a" if frame < 3 else "y")
    gift(image, 2, 24, {})
    gift(image, 18, 24, {"R": "G", "r": "g", "p": "l", "m": "d"})
    stamp(image, 8, 26, ".a.a.", "PPyRR", "rrarr", "RrymR", "#####")
    return image


def actors(atlas):
    # Column and row indices match --cx-x and --cx-y in christmas.css.
    def put(tile, col, row):
        place(atlas, tile, col * 84, 92 + row * 96, 3)

    put(tree(), 0, 0)
    put(snowman(), 1, 0)
    for frame in range(5):
        put(snowman(frame), frame, 1)
        put(tree(frame, "lit"), frame, 2)
    put(snowman(pose="throw"), 0, 3)
    put(tree(pose="throw"), 1, 3)
    put(snowman(pose="love"), 2, 3)
    put(tree(pose="snow"), 3, 3)
    ball = Image.new("RGBA", (16, 16))
    stamp(ball, 1, 6, "..cc.", "....i", "biiiw", "....i", "..cc.")
    snowball(ball, 8, 8)
    place(atlas, ball, 336, 380, 3)
    comet = Image.new("RGBA", (16, 16))
    stamp(comet, 10, 6, "...a.", "..y..", "YYyaa", "..y..", "...a.")
    star(comet, 8, 8)
    place(atlas, comet, 336, 428, 3)


def holly(atlas):
    tile = Image.new("RGBA", (20, 16))
    stamp(tile, 0, 0,
          ".............#......",
          "...##.......#l#.....",
          "..#gt###...#llt##...",
          "..#Glltt#..#ltGG###.",
          ".##gGlltG##tGGggg#..",
          "#tgGGGltg#tGgggd#...",
          ".#tggggGdgGgd###..#.",
          "..##gdgGggg##...##l#",
          "....####dgGg####lt#.",
          ".....#gGdggggggGGg#.",
          "....#Gg##dgGGgggd##.",
          "....#t#..###gtgggd#.",
          "...###......##ggd#..",
          "..............###...")
    for x, y in ((5, 6), (10, 6), (8, 10)):
        stamp(tile, x, y, ".mmm.", "mpwRm", "mRRRr", "mrRrm", ".mmm.")
    place(atlas, tile, 168, 92, 2)


def lights(atlas):
    # A two-pixel grid. Only the glints and a second ring of light pulse.
    wire = Image.new("RGBA", (210, 20))
    glow = Image.new("RGBA", wire.size)
    colors = ("mrRp", "oOay", "dgGt", "mrRp", "oOay", "sBAb",
              "oOay", "mrRp", "oOay", "dgGt", "mrRp", "oOay")
    for start, depth in ((0, 9), (105, 8)):
        cord = [round(depth * (1 - ((x - 52) / 52) ** 2)) - 1 for x in range(105)]
        for x, y in enumerate(cord):
            if y >= 0:
                stamp(wire, start + x, y, "g" if x % 4 else "G")
        for i, x in enumerate((8, 26, 44, 61, 79, 97)):
            ramp = colors[i + start // 105 * 6]
            cx, cy = start + x, cord[x]
            rgb = PALETTE[ramp[2]][:3]
            for dx in range(-6, 7):
                for dy in range(-6, 7):
                    y = cy + dy + 5
                    if 0 <= y < wire.height:
                        level = round(hypot(dx, dy))
                        if level <= 6:
                            if wire.getpixel((cx + dx, y))[3] == 0:
                                wire.putpixel((cx + dx, y), (*rgb, (7 - level) * 6))
                            glow.putpixel((cx + dx, y), (*rgb, (7 - level) * 14))
            stamp(wire, cx - 2, cy, ".#u#.", ".vao.", ".###.",
                  ".123.", "13w42", "13w32", "12332", ".121.", "..1..",
                  swap=dict(zip("1234", ramp)))
            if i % 2:
                stamp(glow, cx, cy + 5, "Y")
            else:
                sparkle(glow, cx, cy + 5, "Y")
                sparkle(glow, cx + 5, cy + 7, ramp[3])
    place(atlas, wire, 0, 12, 2)
    place(atlas, glow, 0, 52, 2)


def ice(atlas):
    # Alpha masks are tinted by T3 for light and dark mode.
    rng = Random(1225)
    ridge = Image.new("RGBA", (210, 10))
    draw = ImageDraw.Draw(ridge)
    x = 0
    while x < 210:
        height = rng.choice((5, 5, 6, 6, 7))
        length = rng.randint(4, 12)
        draw.rectangle((x, height, x + length - 1, 9), fill="white")
        if length >= 6:
            draw.rectangle((x + 1, height - 1, x + length - 2, height), fill="white")
            if height == 5:
                draw.rectangle((x + 2, height - 2, x + 3, height), fill="white")
        x += length
    atlas.paste(ridge.resize((420, 10), Image.Resampling.NEAREST), (0, 0))

    frost = Image.new("RGBA", (210, 48))
    for x in range(66):
        for y in range(42):
            depth = max(0, 1 - (x / 66 + y / 42))
            alpha = int((depth ** 3) * rng.choice((0, 32, 54, 95, 190)))
            if alpha:
                frost.putpixel((209 - x, y), (255, 255, 255, alpha))
    for x, y in ((3, 19), (11, 9), (19, 4), (32, 8), (9, 24), (25, 16)):
        for dx, dy in ((0, 0), (0, 1), (0, -1), (-1, 0), (1, 0)):
            frost.putpixel((209 - x + dx, y + dy), (255, 255, 255, 140 if x + y < 24 else 60))
    place(atlas, frost, 0, 480, 2)


if __name__ == "__main__":
    sheet = Image.new("RGBA", SHEET)
    ice(sheet)
    lights(sheet)
    holly(sheet)
    actors(sheet)
    sheet.save(ROOT / "cursor-dark.png", optimize=True)
