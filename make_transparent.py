from PIL import Image
import sys

img_path = sys.argv[1]
out_path = sys.argv[2]
img = Image.open(img_path).convert("RGBA")
datas = img.getdata()

newData = []
for item in datas:
    # A simple threshold: if it's very dark, make it transparent
    r, p, b, a = item[0], item[1], item[2], item[3]
    # We want to use the brightness as the alpha channel
    # Convert rgb to brightness
    brightness = int(0.299*r + 0.587*p + 0.114*b)
    # If the pixel is close to black, we make it transparent
    if brightness < 10:
        newData.append((0, 0, 0, 0))
    else:
        # keep the original color, but set alpha to brightness
        # This gives a nice smooth antialiased transparency
        newData.append((r, p, b, brightness))

img.putdata(newData)
img.save(out_path, "PNG")
print("Saved transparent PNG")
