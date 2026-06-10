from PIL import Image
import sys

img_path = sys.argv[1]
out_path = sys.argv[2]
img = Image.open(img_path).convert("RGBA")
datas = img.getdata()

newData = []
for item in datas:
    r, g, b, a = item[0], item[1], item[2], item[3]
    
    # The checkerboard is made of white/grey pixels. These have equal or very close R, G, B values.
    # The gold logo has high R, medium G, lower B (warm color).
    
    # If the pixel is close to grayscale (max diff between RGB channels is small)
    curr_max = max(r, g, b)
    curr_min = min(r, g, b)
    
    if (curr_max - curr_min) < 30:
        # It's part of the grey/white checkerboard or anti-aliasing against it
        newData.append((0, 0, 0, 0))
    else:
        # It has color (the gold lines)
        # Optional: remove white backgrounds by making bright stuff more transparent
        if r > 200 and g > 200 and b > 200:
            newData.append((0,0,0,0))
        else:
            newData.append((r, g, b, a))

img.putdata(newData)
img.save(out_path, "PNG")
print("Cleaned logo saved")
