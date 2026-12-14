using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Text;

/// Texte français posé sur les tuiles : « {E} » dessine l'icône d'Æther.
public static class TileText {
	public const string Aether = "{E}";
	static readonly PrivateFontCollection Fonts = new PrivateFontCollection();
	static FontFamily family;

	public static void LoadFont(string ttfPath) {
		Fonts.AddFontFile(ttfPath);
		family = Fonts.Families[0];
	}

	public static Font MakeFont(float size) {
		var style = family.IsStyleAvailable(FontStyle.Bold) ? FontStyle.Bold : FontStyle.Regular;
		return new Font(family, size, style, GraphicsUnit.Pixel);
	}

	static readonly StringFormat Typo = MakeFormat();
	static StringFormat MakeFormat() {
		var f = (StringFormat)StringFormat.GenericTypographic.Clone();
		f.FormatFlags |= StringFormatFlags.MeasureTrailingSpaces;
		return f;
	}

	/// Morceaux d'une ligne : texte ou icône d'Æther.
	static List<string> Tokens(string line) {
		var parts = new List<string>();
		int start = 0;
		while (true) {
			int i = line.IndexOf(Aether, start, StringComparison.Ordinal);
			if (i < 0) { if (start < line.Length) parts.Add(line.Substring(start)); break; }
			if (i > start) parts.Add(line.Substring(start, i - start));
			parts.Add(Aether);
			start = i + Aether.Length;
		}
		return parts;
	}

	static float IconWidth(Font font) { return font.Size * 0.92f; }

	public static float Measure(Graphics g, string line, Font font) {
		float w = 0;
		foreach (var t in Tokens(line))
			w += t == Aether ? IconWidth(font) : g.MeasureString(t, font, int.MaxValue, Typo).Width;
		return w;
	}

	/// Ligne centrée horizontalement sur (cx, baselineTop).
	public static void DrawLine(Graphics g, string line, Font font, Brush brush, Color background, float cx, float top) {
		float x = cx - Measure(g, line, font) / 2;
		foreach (var t in Tokens(line)) {
			if (t == Aether) {
				float d = font.Size * 0.78f;
				DrawAetherIcon(g, x + (IconWidth(font) - d) / 2, top + font.Size * 0.17f, d, brush, background);
				x += IconWidth(font);
			} else {
				g.DrawString(t, font, brush, x, top, Typo);
				x += g.MeasureString(t, font, int.MaxValue, Typo).Width;
			}
		}
	}

	/// Icône d'Æther : disque plein traversé d'une volute.
	public static void DrawAetherIcon(Graphics g, float x, float y, float d, Brush fill, Color cut) {
		g.FillEllipse(fill, x, y, d, d);
		using (var pen = new Pen(cut, Math.Max(1f, d * 0.13f))) {
			g.DrawArc(pen, x + d * 0.2f, y + d * 0.18f, d * 0.5f, d * 0.64f, 90, 180);
			g.DrawLine(pen, x + d * 0.52f, y + d * 0.14f, x + d * 0.52f, y + d * 0.86f);
		}
	}

	/// Coupe le texte en lignes tenant dans la largeur.
	public static List<string> Wrap(Graphics g, string text, Font font, float width) {
		var lines = new List<string>();
		foreach (var paragraph in text.Split('\n')) {
			string current = "";
			foreach (var word in paragraph.Split(' ')) {
				string attempt = current.Length == 0 ? word : current + " " + word;
				if (current.Length > 0 && Measure(g, attempt, font) > width) { lines.Add(current); current = word; }
				else current = attempt;
			}
			lines.Add(current);
		}
		return lines;
	}

	/// Plus grande police (≤ maxSize) pour que le texte tienne dans la boîte.
	public static Font Fit(Graphics g, string text, float width, float height, float maxSize, float lineGap, out List<string> lines) {
		for (float size = maxSize; size >= 7; size -= 0.5f) {
			var font = MakeFont(size);
			lines = Wrap(g, text, font, width);
			float w = 0;
			foreach (var l in lines) w = Math.Max(w, Measure(g, l, font));
			if (w <= width && lines.Count * size * lineGap <= height) return font;
			font.Dispose();
		}
		var small = MakeFont(7);
		lines = Wrap(g, text, small, width);
		return small;
	}

	/// Bloc de texte centré dans la boîte, ajusté à sa taille.
	public static void DrawBlock(Graphics g, string text, RectangleF box, float maxSize, Brush brush, Color background, float lineGap = 1.12f) {
		List<string> lines;
		using (var font = Fit(g, text, box.Width, box.Height, maxSize, lineGap, out lines)) {
			float lineH = font.Size * lineGap;
			float y = box.Y + (box.Height - lines.Count * lineH) / 2 + (lineH - font.Size * 1.16f) / 2;
			foreach (var l in lines) { DrawLine(g, l, font, brush, background, box.X + box.Width / 2, y); y += lineH; }
		}
	}

	/// Texte suivant un arc (sens horaire, haut des lettres vers l'extérieur), centré sur l'angle donné.
	public static void DrawArc(Graphics g, string text, Font font, Brush brush, Color background, PointF c, float radius, float centerDeg) {
		var tokens = new List<string>();
		foreach (var t in Tokens(text)) {
			if (t == Aether) tokens.Add(t);
			else foreach (char ch in t) tokens.Add(ch.ToString());
		}
		var widths = new List<float>();
		float total = 0;
		foreach (var t in tokens) {
			float w = t == Aether ? IconWidth(font) : (t == " " ? font.Size * 0.3f : g.MeasureString(t, font, int.MaxValue, Typo).Width);
			widths.Add(w); total += w;
		}
		double angle = centerDeg * Math.PI / 180 - total / 2 / radius;
		for (int i = 0; i < tokens.Count; i++) {
			double mid = angle + widths[i] / 2 / radius;
			var state = g.Save();
			g.TranslateTransform(c.X + (float)(Math.Cos(mid) * radius), c.Y + (float)(Math.Sin(mid) * radius));
			g.RotateTransform((float)(mid * 180 / Math.PI) + 90);
			if (tokens[i] == Aether) {
				float d = font.Size * 0.78f;
				DrawAetherIcon(g, -d / 2, -font.Size * 0.55f, d, brush, background);
			} else if (tokens[i] != " ") {
				g.DrawString(tokens[i], font, brush, -widths[i] / 2, -font.Size * 0.72f, Typo);
			}
			g.Restore(state);
			angle += widths[i] / radius;
		}
	}

	public static void Smooth(Graphics g) {
		g.SmoothingMode = SmoothingMode.AntiAlias;
		g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
		g.InterpolationMode = InterpolationMode.HighQualityBicubic;
	}
}
