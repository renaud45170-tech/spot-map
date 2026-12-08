"""Construit l'e-mail d'un article de la gazette, au format du back-office.
Usage : python3 email_article.py <edition.json> <slug> <dossier_visuels> <sortie_dir> [numero] [total] [agence.json]
<edition.json> : liste JSON des articles (schéma bo1). [agence.json] : document « config/agence » (nom, adresse, telephone, texte).
Produit sortie_dir/email.html, email.txt, sujet.txt, pieces.json (chemin + nom de chaque pièce jointe)."""
import json, sys, os, html, re, hashlib

AGENCE = {"nom": "Guy Hoquet Villepreux", "adresse": "2 bis avenue de Touraine, 78450 Villepreux", "telephone": "01 76 52 20 14",
          "texte": "Achat, vente, estimation, location et gestion locative : notre équipe vous accompagne à Villepreux, Les Clayes-sous-Bois, Plaisir, Chavenay et Fontenay-le-Fleury."}
PJ = [("desktop", "visuel-desktop_1440x745", "01_Visuel-desktop_1440x745.jpg", "Visuel (desktop)"),
      ("mobile", "visuel-mobile_750x1000", "03_Visuel-mobile_750x1000.jpg", "Visuel mobile"),
      ("vignette", "vignette_390x252", "04_Vignette_390x252.jpg", "Vignette"),
      ("faq", "image-faq-desktop_1440x745", "04_Image-desktop-FAQ_1440x745.jpg", "Image desktop (FAQ)")]
e = html.escape
# Couleurs du design system Guy Hoquet Villepreux : bleu nuit, bleu vif (accent unique), blanc
GREEN, INK, MUTED, LINE, BG, OCHRE = "#0f0a30", "#0f0a30", "#5a5873", "#dcdbe6", "#f4f4f8", "#006fff"

def agence_html(a):
    return f"<h2>Votre agence immobilière à Villepreux</h2>\n<p><strong>{e(a['nom'])}</strong>, {e(a['adresse'])}. Tél. {e(a['telephone'])}. {e(a['texte'])}</p>"

def section(num, titre):
    return (f'<tr><td style="padding:26px 0 8px;border-bottom:2px solid {GREEN}">'
            f'<span style="font:12px monospace;color:{MUTED}">{num}</span>&nbsp;&nbsp;'
            f'<span style="font:bold 19px Montserrat,Arial,sans-serif;color:{GREEN}">{e(titre)}</span></td></tr>')

def champ(label, valeur, note=None, raw=False):
    v = valeur if raw else e(valeur or "—").replace("\n", "<br>")
    n = f'<div style="font:12px Montserrat,Arial,sans-serif;color:{MUTED};padding-top:4px">{e(note)}</div>' if note else ""
    return (f'<tr><td style="padding:12px 0 0">'
            f'<div style="font:bold 13px Montserrat,Arial,sans-serif;color:{INK};padding-bottom:4px">{e(label)}</div>'
            f'<div style="background:{BG};border:1px solid {LINE};border-radius:6px;padding:10px 14px;font:15px/1.5 Montserrat,Arial,sans-serif;color:{INK}">{v}</div>{n}</td></tr>')

def build(ed_path, slug, vis_dir, out_dir, num=1, total=1, agence=AGENCE):
    arts = json.load(open(ed_path))
    a = next(x for x in arts if x["slug"] == slug)
    os.makedirs(out_dir, exist_ok=True)
    contenu = a["contenu_html"].strip() + "\n" + agence_html(agence)
    f, s, m = a.get("faq", {}), a.get("seo", {}), a.get("maillage", {})
    rows = []
    rows.append(f'<tr><td style="padding:0 0 6px;font:12px monospace;letter-spacing:1px;color:{MUTED}">GAZETTE DU LUNDI · ÉDITION DU {e(a["edition"])} · ARTICLE {num}/{total}</td></tr>')
    rows.append(f'<tr><td style="font:bold 24px/1.2 Montserrat,Arial,sans-serif;color:{INK};padding-bottom:6px">{e(a["titre"])}</td></tr>')
    rows.append(f'<tr><td style="font:14px Montserrat,Arial,sans-serif;color:{MUTED}">{e(a["ville"])} · {e(a.get("categorie",""))}</td></tr>')
    if a.get("a_verifier"):
        rows.append(f'<tr><td style="padding-top:14px"><div style="background:#e8f1ff;border-radius:6px;padding:10px 14px;font:14px Montserrat,Arial,sans-serif;color:{INK}"><b style="color:{OCHRE}">À vérifier avant publication :</b> {e(a["a_verifier"])}</div></td></tr>')
    rows.append(f'<tr><td style="padding-top:14px;font:14px/1.5 Montserrat,Arial,sans-serif;color:{INK}">Chaque encadré correspond à un champ du back-office, dans le même ordre que le formulaire. Les visuels sont en pièces jointes, nommés selon leur emplacement.</td></tr>')
    rows.append(section("01", "Contenu"))
    rows.append(champ("Titre", a["titre"]))
    rows.append(champ("Contenu", f'<div style="font:15px/1.55 Montserrat,Arial,sans-serif">{contenu}</div>', "Sélectionnez tout le texte de cet encadré et collez-le dans l'éditeur : intertitres, listes et liens sont conservés.", raw=True))
    rows.append(section("02", "Visuels"))
    rows.append(champ("Fichiers en pièces jointes", "01_Visuel-desktop_1440x745.jpg → Visuel desktop\n03_Visuel-mobile_750x1000.jpg → Visuel mobile\n04_Vignette_390x252.jpg → Vignette"))
    rows.append(champ("Description de l'image", a.get("alt_visuel"), "Laisser « Image floutée » décochée."))
    rows.append(section("03", "FAQ"))
    rows.append(champ("Surtitre", f.get("surtitre")))
    rows.append(champ("Titre", f.get("titre")))
    for i, qa in enumerate(f.get("items", []), 1):
        rows.append(champ(f"Question {i}", qa["q"]))
        rows.append(champ(f"Réponse {i}", qa["r"]))
    rows.append(champ("Image desktop (FAQ)", "Pièce jointe : 04_Image-desktop-FAQ_1440x745.jpg", "Image mobile (FAQ) : laisser vide, l'image desktop est réutilisée."))
    rows.append(champ("Texte alternatif de l'image FAQ", a.get("alt_faq")))
    rows.append(section("04", "Sources"))
    for i, so in enumerate(a.get("sources", []), 1):
        rows.append(champ(f"Source {i} – Libellé", so["libelle"]))
        rows.append(champ(f"Source {i} – Redirection", so["url"]))
    rows.append(section("05", "Maillage interne"))
    rows.append(champ("Titre du bloc", m.get("titre_bloc")))
    rows.append(champ("Articles à proposer (+ Ajouter un article)", "\n".join(f"{i}. {x['titre']}" for i, x in enumerate(m.get("articles", []), 1)), "À sélectionner uniquement s'ils sont déjà publiés sur le site."))
    rows.append(section("06", "Référencement (SEO)"))
    rows.append(champ("Titre pour Google (meta title)", s.get("meta_title"), f"{len(s.get('meta_title',''))} caractères"))
    rows.append(champ("Description pour Google (meta description)", s.get("meta_description"), f"{len(s.get('meta_description',''))} caractères"))
    for i, k in enumerate(s.get("mots_cles", []), 1):
        rows.append(champ(f"Mot clé {i} (puis Entrée)", k))
    rows.append(champ("Faire apparaître cet article dans les moteurs de recherche", "Laisser cochée"))
    body = (f'<!doctype html><html><body style="margin:0;background:#ffffff">'
            f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:20px 12px">'
            f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px">{"".join(rows)}'
            f'<tr><td style="padding:28px 0 0;font:12px Montserrat,Arial,sans-serif;color:{MUTED}">E-mail préparé automatiquement pour l\'agence Guy Hoquet Villepreux.</td></tr>'
            f'</table></td></tr></table></body></html>')
    open(os.path.join(out_dir, "email.html"), "w").write(body)
    # Version texte
    t = [f"GAZETTE DU LUNDI – ARTICLE {num}/{total}", a["titre"], ""]
    if a.get("a_verifier"): t += ["À VÉRIFIER : " + a["a_verifier"], ""]
    plain = re.sub(r"<li>", "- ", contenu); plain = re.sub(r"</(p|h2|h3|li|ul)>", "\n", plain); plain = html.unescape(re.sub(r"<[^>]+>", "", plain))
    t += ["01 CONTENU", "Titre : " + a["titre"], "Contenu :", plain.strip(), "",
          "02 VISUELS (pièces jointes)", "Description de l'image : " + a.get("alt_visuel", ""), "",
          "03 FAQ", "Surtitre : " + f.get("surtitre", ""), "Titre : " + f.get("titre", "")]
    for i, qa in enumerate(f.get("items", []), 1): t += [f"Question {i} : {qa['q']}", f"Réponse {i} : {qa['r']}"]
    t += ["Texte alternatif image FAQ : " + a.get("alt_faq", ""), "", "04 SOURCES"]
    for so in a.get("sources", []): t += [f"{so['libelle']} – {so['url']}"]
    t += ["", "05 MAILLAGE INTERNE", "Titre du bloc : " + m.get("titre_bloc", "")] + [f"- {x['titre']}" for x in m.get("articles", [])]
    t += ["", "06 SEO", "Titre pour Google : " + s.get("meta_title", ""), "Description pour Google : " + s.get("meta_description", ""), "Mots clés : " + ", ".join(s.get("mots_cles", [])), "Moteurs de recherche : laisser cochée"]
    open(os.path.join(out_dir, "email.txt"), "w").write("\n".join(t))
    sujet = f"Gazette {num}/{total} – {a['titre']}"
    open(os.path.join(out_dir, "sujet.txt"), "w").write(sujet)
    pieces = []
    for key, suffix, nom, _ in PJ:
        p = os.path.abspath(os.path.join(vis_dir, f"{slug}__{suffix}.jpg"))
        h = hashlib.sha256(open(p, "rb").read()).hexdigest()
        pieces.append({"content": f"sha256:{h}:{p}", "filename": nom, "mimeType": "image/jpeg"})
    json.dump(pieces, open(os.path.join(out_dir, "pieces.json"), "w"), ensure_ascii=False)
    return sujet

if __name__ == "__main__":
    a = sys.argv
    ag = dict(AGENCE)
    if len(a) > 7:
        cfg = json.load(open(a[7]))
        ag.update({k: v for k, v in cfg.items() if k in AGENCE and isinstance(v, str) and v.strip()})
    print(build(a[1], a[2], a[3], a[4], int(a[5]) if len(a) > 5 else 1, int(a[6]) if len(a) > 6 else 1, ag))
