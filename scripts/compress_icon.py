from pathlib import Path
from PIL import Image

project = Path("/home/ubuntu/mero-nani-care")
source = Path("/home/ubuntu/webdev-static-assets/mero-nani-care-icon.png")
targets = [
    project / "assets/images/icon.png",
    project / "assets/images/splash-icon.png",
    project / "assets/images/favicon.png",
    project / "assets/images/android-icon-foreground.png",
]

with Image.open(source) as original:
    image = original.convert("RGB")
    image.thumbnail((1024, 1024), Image.Resampling.LANCZOS)
    optimized = image.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    for target in targets:
        optimized.save(target, format="PNG", optimize=True, compress_level=9)
        print(f"{target.name}: {target.stat().st_size} bytes")
