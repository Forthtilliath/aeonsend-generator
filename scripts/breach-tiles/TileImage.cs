using System;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

/// Chargement d'une tuile de brèche : détourage, rotation, mise à l'échelle.
public static class TileImage {
	public const int Size = 512;

	/// Image du wiki ramenée à un carré de 512 px, texte central à l'endroit.
	public static Bitmap Normalize(string path, int rotateClockwise) {
		using (var raw = (Bitmap)Image.FromFile(path))
		using (var flat = Flatten(raw)) {
			Rectangle box = FindTile(flat);
			var dst = new Bitmap(Size, Size, PixelFormat.Format24bppRgb);
			using (var g = Graphics.FromImage(dst)) {
				g.InterpolationMode = InterpolationMode.HighQualityBicubic;
				g.PixelOffsetMode = PixelOffsetMode.HighQuality;
				g.DrawImage(flat, new Rectangle(0, 0, Size, Size), box, GraphicsUnit.Pixel);
			}
			switch (((rotateClockwise % 360) + 360) % 360) {
				case 90: dst.RotateFlip(RotateFlipType.Rotate90FlipNone); break;
				case 180: dst.RotateFlip(RotateFlipType.Rotate180FlipNone); break;
				case 270: dst.RotateFlip(RotateFlipType.Rotate270FlipNone); break;
			}
			return dst;
		}
	}

	/// Zone fixe d'une image plus grande (ex. brèche posée sur un plateau, que le
	/// détourage automatique ne peut pas isoler), ramenée à 512 px.
	public static Bitmap Crop(string path, int x, int y, int width, int height) {
		using (var raw = (Bitmap)Image.FromFile(path))
		using (var flat = Flatten(raw)) {
			var box = Rectangle.Intersect(new Rectangle(x, y, width, height), new Rectangle(0, 0, flat.Width, flat.Height));
			if (box.Width < width || box.Height < height) throw new ArgumentException("Zone de découpe hors de l'image");
			var dst = new Bitmap(Size, Size, PixelFormat.Format24bppRgb);
			using (var g = Graphics.FromImage(dst)) {
				g.InterpolationMode = InterpolationMode.HighQualityBicubic;
				g.PixelOffsetMode = PixelOffsetMode.HighQuality;
				g.DrawImage(flat, new Rectangle(0, 0, Size, Size), box, GraphicsUnit.Pixel);
			}
			return dst;
		}
	}

	/// Pose l'image (éventuellement transparente) sur un fond blanc.
	static Bitmap Flatten(Bitmap src) {
		var dst = new Bitmap(src.Width, src.Height, PixelFormat.Format24bppRgb);
		using (var g = Graphics.FromImage(dst)) {
			g.Clear(Color.White);
			g.DrawImage(src, 0, 0, src.Width, src.Height);
		}
		return dst;
	}

	/// Zone de la tuile : lignes et colonnes majoritairement non blanches.
	static Rectangle FindTile(Bitmap bmp) {
		int w = bmp.Width, h = bmp.Height;
		byte[] px = Pixels(bmp, out int stride);
		Func<int, int, bool> ink = (x, y) => {
			int i = y * stride + x * 3;
			return px[i] < 238 || px[i + 1] < 238 || px[i + 2] < 238;
		};
		int top = 0, bottom = h - 1, left = 0, right = w - 1;
		Func<int, bool> rowFull = y => { int n = 0; for (int x = 0; x < w; x++) if (ink(x, y)) n++; return n > w * 0.6; };
		Func<int, bool> colFull = x => { int n = 0; for (int y = 0; y < h; y++) if (ink(x, y)) n++; return n > h * 0.6; };
		while (top < h / 3 && !rowFull(top)) top++;
		while (bottom > h * 2 / 3 && !rowFull(bottom)) bottom--;
		while (left < w / 3 && !colFull(left)) left++;
		while (right > w * 2 / 3 && !colFull(right)) right--;
		return Rectangle.FromLTRB(left, top, right + 1, bottom + 1);
	}

	public static byte[] Pixels(Bitmap bmp, out int stride) {
		var data = bmp.LockBits(new Rectangle(0, 0, bmp.Width, bmp.Height), ImageLockMode.ReadOnly, PixelFormat.Format24bppRgb);
		stride = data.Stride;
		var buf = new byte[stride * bmp.Height];
		Marshal.Copy(data.Scan0, buf, 0, buf.Length);
		bmp.UnlockBits(data);
		return buf;
	}
}
