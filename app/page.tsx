"use client";

import { useEffect, useMemo, useState } from "react";
import Button from "@/components/button";
import Card from "@/components/card";

type ArticleCard = {
  title: string;
  description: string;
  pageid?: number;
};

type WikipediaSearchHit = {
  title: string;
  snippet: string;
  pageid: number;
};

const LANG_CHOICES = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
];

const buildEndpoint = (lang: string) =>
  `https://${lang}.wikipedia.org/w/api.php`;

const stripHtml = (value: string) => value.replace(/<\/?[^>]+(>|$)/g, "");

async function fetchRelatedArticles(
  topic: string,
  lang: string
): Promise<ArticleCard[]> {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: topic,
    srnamespace: "0",
    srlimit: "6",
    format: "json",
    origin: "*",
  });

  const response = await fetch(`${buildEndpoint(lang)}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Wikipedia API indisponible pour le moment.");
  }

  const data = await response.json();
  const hits: WikipediaSearchHit[] = data?.query?.search ?? [];

  return hits.slice(0, 3).map((hit) => ({
    title: hit.title,
    description: stripHtml(hit.snippet || "Article lié"),
    pageid: hit.pageid,
  }));
}

async function fetchRandomArticles(lang: string): Promise<ArticleCard[]> {
  const params = new URLSearchParams({
    action: "query",
    generator: "random",
    grnnamespace: "0",
    grnlimit: "3",
    prop: "extracts",
    exchars: "140",
    explaintext: "1",
    format: "json",
    origin: "*",
  });

  const response = await fetch(`${buildEndpoint(lang)}?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Impossible de récupérer des articles initiaux.");
  }

  const data = await response.json();
  const pages = data?.query?.pages ?? {};
  return Object.values(pages).map((page: any) => ({
    title: page.title,
    description: page.extract || "Article Wikipédia",
    pageid: page.pageid,
  }));
}

export default function Home() {
  const [layers, setLayers] = useState<ArticleCard[][]>([]);
  const [path, setPath] = useState<ArticleCard[]>([]);
  const [selectedLangs, setSelectedLangs] = useState<string[]>(["en"]);
  const [isLoading, setIsLoading] = useState(false);
  const [bootLoading, setBootLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTree, setShowTree] = useState(false);

  const activeLanguage = useMemo(
    () => selectedLangs[0] ?? "en",
    [selectedLangs]
  );

  const currentLayer = layers[layers.length - 1] ?? [];

  const toggleLanguage = (code: string) => {
    setSelectedLangs((current) => {
      if (current.includes(code)) {
        const next = current.filter((c) => c !== code);
        return next.length ? next : ["en"];
      }
      return [code, ...current];
    });
  };

  const hydrateInitial = async (lang: string) => {
    setBootLoading(true);
    setError(null);
    setShowTree(false);
    try {
      const randomSet = await fetchRandomArticles(lang);
      setLayers([randomSet]);
      setPath([]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de charger des articles."
      );
      setLayers([]);
      setPath([]);
    } finally {
      setBootLoading(false);
    }
  };

  useEffect(() => {
    hydrateInitial(activeLanguage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLanguage]);

  const handleSelectArticle = async (article: ArticleCard) => {
    setIsLoading(true);
    setError(null);
    setShowTree(false);
    try {
      const next = await fetchRelatedArticles(article.title, activeLanguage);
      setPath((prev) => [...prev, article]);
      if (next.length === 0) {
        const fallback = await fetchRandomArticles(activeLanguage);
        setLayers((prev) => [...prev, fallback]);
      } else {
        setLayers((prev) => [...prev, next]);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Impossible de récupérer des articles liés."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const goBack = () => {
    if (!path.length) return;
    setPath((prev) => prev.slice(0, -1));
    setLayers((prev) => prev.slice(0, -1));
    setShowTree(false);
  };

  const reset = () => {
    hydrateInitial(activeLanguage);
  };

  const treeLines = path.map((node, idx) => {
    const prefix = idx === path.length - 1 ? "└─" : "├─";
    return `${"  ".repeat(idx)}${prefix} ${node.title}`;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black px-6 py-12 text-emerald-100">
      <main className="mx-auto flex max-w-6xl flex-col gap-8 rounded-3xl border border-emerald-900/50 bg-[#0a0f0a] p-8 shadow-[0_0_0_1px_rgba(16,185,129,0.15)] sm:p-12">
        <header className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-900/60 bg-emerald-500/10 text-3xl font-black text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.15)]">
              🐇
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-emerald-400/80">
                Kaninhall · Infinite Learning
              </p>
              <h1 className="text-3xl font-semibold text-emerald-100 sm:text-4xl">
                Naviguez entre les articles Wikipédia, sans fin.
              </h1>
            </div>
          </div>
          <p className="max-w-3xl text-lg text-emerald-100/80">
            Thématiques initiales tirées de Wikipédia (articles aléatoires),
            navigation vers des articles liés, choix de langue, retour en arrière
            et arborescence finale du parcours.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-emerald-300">
              Langues du contenu
            </span>
            {LANG_CHOICES.map((lang) => {
              const isActive = selectedLangs.includes(lang.code);
              return (
                <Button
                  key={lang.code}
                  variant="ghost"
                  onClick={() => toggleLanguage(lang.code)}
                  className={`px-3 py-2 text-xs ${
                    isActive
                      ? "border-emerald-400 text-emerald-100"
                      : "border-emerald-800 text-emerald-400"
                  }`}
                >
                  {lang.label} ({lang.code})
                </Button>
              );
            })}
            <span className="text-xs text-emerald-400/70">
              Langue active: {activeLanguage}
            </span>
          </div>
        </header>

        <section className="flex flex-col gap-4 rounded-2xl border border-emerald-900/60 bg-black/40 p-6 shadow-inner">
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={() => setShowTree(true)}
              loadingText="Calcul..."
            >
              Arrêter le parcours · Voir l&apos;arborescence
            </Button>
            <Button variant="ghost" onClick={goBack} disabled={!path.length}>
              Revenir au lien précédent
            </Button>
            <Button variant="ghost" onClick={reset} loadingText="Chargement...">
              Réinitialiser
            </Button>
          </div>
          <p className="text-sm text-emerald-400/80">
            Sélectionnez une carte pour ouvrir trois nouveaux articles liés. Une
            seule carte active est nécessaire pour continuer.
          </p>
          {error ? (
            <div className="rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-red-200">
              {error}
            </div>
          ) : null}
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {currentLayer.map((article) => (
            <Card
              key={`${article.title}-${article.pageid ?? ""}`}
              title={article.title}
              description={article.description}
              badge={activeLanguage.toUpperCase()}
              onClick={() => handleSelectArticle(article)}
              footer={
                <span className="text-xs text-emerald-400/80">
                  Cliquer pour ouvrir 3 articles liés
                </span>
              }
            />
          ))}
        </section>

        {(isLoading || bootLoading) && (
          <div className="rounded-xl border border-emerald-900/60 bg-emerald-500/5 px-4 py-3 text-emerald-200">
            Recherche d&apos;articles Wikipédia...
          </div>
        )}

        {showTree && (
          <section className="rounded-2xl border border-emerald-900/60 bg-black/50 p-6">
            <h2 className="text-xl font-semibold text-emerald-100">
              Arborescence du parcours
            </h2>
            {path.length === 0 ? (
              <p className="mt-3 text-sm text-emerald-400/80">
                Aucun parcours enregistré pour l&apos;instant.
              </p>
            ) : (
              <pre className="mt-3 overflow-auto rounded-xl bg-emerald-950/50 p-4 text-sm leading-7 text-emerald-200">
                <code>{["Articles sélectionnés:", ...treeLines].join("\n")}</code>
              </pre>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
