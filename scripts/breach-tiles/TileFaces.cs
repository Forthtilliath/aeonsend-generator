using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;

/// Traduction posée sur les deux faces d'une tuile de brèche (512 × 512 px).
public static class TileFaces {
	static readonly Color Ink = Color.FromArgb(30, 30, 32);
	static readonly Color Light = Color.FromArgb(244, 243, 238);
	static readonly Color Navy = Color.FromArgb(27, 49, 92);
	static readonly Color NavyDark = Color.FromArgb(16, 30, 62);

	// ---------- Face ouverte : bandeaux clairs ----------

	/// Bandeaux clairs (gris très pâle, peu saturés) du bas de la tuile.
	public static List<RectangleF> DetectBanners(Bitmap bmp, int fromY) {
		byte[] px = TileImage.Pixels(bmp, out int stride);
		int w = bmp.Width, x0 = 30, x1 = w - 30;
		Func<int, int, bool> light = (x, y) => {
			int i = y * stride + x * 3, b = px[i], gr = px[i + 1], r = px[i + 2];
			int max = Math.Max(r, Math.Max(gr, b)), min = Math.Min(r, Math.Min(gr, b));
			return min > 170 && max - min < 40;
		};
		var rows = new bool[bmp.Height];
		for (int y = fromY; y < bmp.Height - 4; y++) {
			int n = 0;
			for (int x = x0; x < x1; x++) if (light(x, y)) n++;
			rows[y] = n > (x1 - x0) * 0.5;
		}
		var boxes = new List<RectangleF>();
		for (int y = fromY; y < bmp.Height; y++) {
			if (!rows[y]) continue;
			int start = y;
			while (y < bmp.Height && rows[y]) y++;
			if (y - start < 12) continue;
			int left = x0, right = x1;
			Func<int, bool> col = x => { int n = 0; for (int yy = start; yy < y; yy++) if (light(x, yy)) n++; return n > (y - start) * 0.5; };
			while (left < w / 2 && !col(left)) left++;
			while (right > w / 2 && !col(right)) right--;
			boxes.Add(RectangleF.FromLTRB(left, start, right + 1, y));
		}
		return boxes;
	}

	/// Recouvre un bandeau clair et y écrit le texte français.
	public static void Banner(Bitmap bmp, RectangleF box, string text, float maxSize) {
		using (var g = Graphics.FromImage(bmp)) {
			TileText.Smooth(g);
			var inner = RectangleF.Inflate(box, -3, -3);
			using (var path = Rounded(inner, Math.Min(8, inner.Height / 3)))
			using (var fill = new LinearGradientBrush(inner, Light, Color.FromArgb(214, 214, 210), 90f))
				g.FillPath(fill, path);
			using (var ink = new SolidBrush(Ink))
				TileText.DrawBlock(g, text, RectangleF.Inflate(inner, -8, -2), maxSize, ink, Light);
		}
	}

	/// Panneau sombre (tuiles artificielles) avec texte clair.
	public static void Panel(Bitmap bmp, RectangleF box, string text, float maxSize, Color fill) {
		using (var g = Graphics.FromImage(bmp)) {
			TileText.Smooth(g);
			using (var path = Rounded(box, 10))
			using (var b = new SolidBrush(fill)) g.FillPath(b, path);
			using (var ink = new SolidBrush(Color.FromArgb(242, 236, 222)))
				TileText.DrawBlock(g, text, RectangleF.Inflate(box, -8, -4), maxSize, ink, fill);
		}
	}

	// ---------- Face fermée : anneau, disque central, bords ----------

	static readonly Color Silver = Color.FromArgb(196, 202, 212);

	/// Anneau redessiné (bande bleue, liserés argentés, flèche) qui recouvre l'original.
	/// gapAt : angle de l'ouverture de l'anneau (90 = en bas, 270 = en haut).
	public static void Ring(Bitmap bmp, PointF c, float inner, float outer, float gapAt) {
		using (var g = Graphics.FromImage(bmp)) {
			TileText.Smooth(g);
			float cover = outer + 6;
			using (var dark = new SolidBrush(NavyDark)) g.FillEllipse(dark, c.X - cover, c.Y - cover, cover * 2, cover * 2);
			float mid = (inner + outer) / 2, band = outer - inner;
			using (var pen = new Pen(Navy, band)) {
				float start = gapAt + 22, sweep = 330;
				g.DrawArc(pen, c.X - mid, c.Y - mid, mid * 2, mid * 2, start, sweep);
				using (var silver = new Pen(Silver, 3)) {
					g.DrawArc(silver, c.X - outer, c.Y - outer, outer * 2, outer * 2, start, sweep);
					g.DrawArc(silver, c.X - inner, c.Y - inner, inner * 2, inner * 2, start, sweep);
				}
				{
					// Pointe de flèche au bout de l'anneau, dans le sens horaire.
					double a = (start + sweep) * Math.PI / 180, t = a + Math.PI / 2;
					PointF P(double r, double da) => new PointF(c.X + (float)(Math.Cos(a + da) * r), c.Y + (float)(Math.Sin(a + da) * r));
					var tip = P(mid, 0.16);
					var head = new[] { P(outer + 9, 0), tip, P(inner - 9, 0) };
					using (var fill = new SolidBrush(Navy)) g.FillPolygon(fill, head);
					using (var silver = new Pen(Silver, 3)) g.DrawPolygon(silver, head);
				}
			}
		}
	}

	/// Disque central : nom de la brèche, numéro, effet une fois ouverte.
	public static void Center(Bitmap bmp, PointF c, float radius, string name, string numeral, string effect) {
		using (var g = Graphics.FromImage(bmp)) {
			TileText.Smooth(g);
			var disc = new RectangleF(c.X - radius, c.Y - radius, radius * 2, radius * 2);
			using (var path = new GraphicsPath()) {
				path.AddEllipse(disc);
				using (var fill = new PathGradientBrush(path) { CenterColor = Navy, SurroundColors = new[] { NavyDark } })
					g.FillPath(fill, path);
			}
			bool hasEffect = !string.IsNullOrEmpty(effect);
			float top = c.Y - radius * (hasEffect ? 0.86f : 0.74f);
			var nameBox = new RectangleF(c.X - radius * 0.74f, top, radius * 1.48f, radius * (hasEffect ? 0.62f : 0.7f));
			using (var white = new SolidBrush(Color.FromArgb(242, 242, 246)))
				TileText.DrawBlock(g, name, nameBox, radius * 0.2f, white, Navy, 1.0f);
			float numTop = nameBox.Bottom + radius * 0.02f;
			float numSize = radius * (hasEffect ? 0.36f : 0.5f);
			Numeral(g, numeral, numSize, c.X, numTop);
			if (hasEffect) {
				var fx = new RectangleF(c.X - radius * 0.8f, numTop + numSize * 1.08f, radius * 1.6f, c.Y + radius * 0.84f - (numTop + numSize * 1.08f));
				using (var white = new SolidBrush(Color.FromArgb(236, 236, 242)))
					TileText.DrawBlock(g, effect, fx, radius * 0.16f, white, Navy, 1.08f);
			}
		}
	}

	/// Chiffre romain argenté.
	static void Numeral(Graphics g, string numeral, float size, float cx, float top) {
		using (var font = TileText.MakeFont(size))
		using (var path = new GraphicsPath()) {
			var fmt = StringFormat.GenericTypographic;
			float w = g.MeasureString(numeral, font, int.MaxValue, fmt).Width;
			path.AddString(numeral, font.FontFamily, (int)font.Style, size, new PointF(cx - w / 2, top), fmt);
			var bounds = path.GetBounds();
			using (var silver = new LinearGradientBrush(bounds, Color.White, Color.FromArgb(150, 160, 175), 90f))
			using (var edge = new Pen(Color.FromArgb(20, 25, 40), Math.Max(1.5f, size * 0.05f)))
			{ g.DrawPath(edge, path); g.FillPath(silver, path); }
		}
	}

	/// Étiquette « N Æ : Stabiliser » sur l'anneau (angle 0° = droite, sens horaire).
	public static void RingLabel(Bitmap bmp, PointF c, float radius, float deg, string text, float size) {
		using (var g = Graphics.FromImage(bmp)) {
			TileText.Smooth(g);
			using (var font = TileText.MakeFont(size))
			using (var white = new SolidBrush(Color.FromArgb(238, 238, 244)))
				TileText.DrawArc(g, text, font, white, Navy, c, radius - size * 0.14f, deg);
		}
	}

	/// Étiquette « N Æ : Ouvrir » sur un bord (0 = haut, 90 = droite, 180 = bas, 270 = gauche).
	public static void EdgeLabel(Bitmap bmp, PointF c, float distance, int side, string text, float size, float minWidth) {
		using (var g = Graphics.FromImage(bmp)) {
			TileText.Smooth(g);
			double a = (side - 90) * Math.PI / 180;
			g.TranslateTransform(c.X + (float)Math.Cos(a) * distance, c.Y + (float)Math.Sin(a) * distance);
			g.RotateTransform(side);
			using (var font = TileText.MakeFont(size)) {
				float w = Math.Max(minWidth, TileText.Measure(g, text, font) + size * 1.4f);
				float h = size * 2.1f;
				var pill = new RectangleF(-w / 2, -h / 2, w, h);
				var bg = Color.FromArgb(14, 18, 28);
				using (var path = Rounded(pill, h / 2))
				using (var b = new SolidBrush(bg)) g.FillPath(b, path);
				using (var white = new SolidBrush(Color.FromArgb(244, 244, 248)))
					TileText.DrawLine(g, text, font, white, Color.FromArgb(14, 18, 28), 0, -size * 0.6f);
			}
		}
	}

	public static GraphicsPath Rounded(RectangleF r, float radius) {
		var p = new GraphicsPath();
		float d = Math.Max(1, radius * 2);
		p.AddArc(r.X, r.Y, d, d, 180, 90);
		p.AddArc(r.Right - d, r.Y, d, d, 270, 90);
		p.AddArc(r.Right - d, r.Bottom - d, d, d, 0, 90);
		p.AddArc(r.X, r.Bottom - d, d, d, 90, 90);
		p.CloseFigure();
		return p;
	}
}
