import { useState, useEffect } from "react";
import { Search, Loader2, PackageSearch, Lock, Unlock } from "lucide-react";
import { fetchArticles, lookupArticle, SECRET_PIN, type Article } from "@/data/articles";

const Index = () => {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<Article | null>(null);
  const [searched, setSearched] = useState(false);
  const [articles, setArticles] = useState<Record<string, Article> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [pin, setPin] = useState("");
  const [priceUnlocked, setPriceUnlocked] = useState(false);
  const [pinError, setPinError] = useState(false);

  useEffect(() => {
    fetchArticles()
      .then(setArticles)
      .catch((e) => {
        if (e.message === "SHEET_URL_NOT_SET") {
          setError("Google Sheet URL not configured.");
        } else {
          setError("Failed to load article data.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = () => {
    if (!query.trim() || !articles) return;
    setResult(lookupArticle(articles, query));
    setSearched(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleUnlock = () => {
    if (pin === SECRET_PIN) {
      setPriceUnlocked(true);
      setPinError(false);
      setPin("");
    } else {
      setPriceUnlocked(false);
      setPinError(true);
    }
  };

  const handlePinKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleUnlock();
  };

  const articleCount = articles ? Object.keys(articles).length : 0;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background via-background to-accent/30 px-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <PackageSearch className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Article Lookup
          </h1>
          <p className="text-sm text-muted-foreground">
            Search by article number to get details
          </p>
        </div>

        {/* PIN Card */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-lg shadow-primary/5">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
            Price Access
          </p>
          <div className="flex gap-2 items-center">
            <div className="relative flex-1">
              {priceUnlocked
                ? <Unlock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-green-500" />
                : <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              }
              <input
                type="password"
                value={pin}
                onChange={(e) => { setPin(e.target.value); setPinError(false); }}
                onKeyDown={handlePinKeyDown}
                placeholder="Enter PIN to unlock prices"
                className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow font-mono tracking-widest"
              />
            </div>
            <button
              onClick={handleUnlock}
              className="rounded-xl bg-primary px-4 py-2.5 text-sm text-primary-foreground font-medium transition-all hover:opacity-90 active:scale-[0.97]"
            >
              Unlock
            </button>
            <span className={`text-xs font-medium px-3 py-1.5 rounded-full border ${priceUnlocked ? "bg-green-50 text-green-700 border-green-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
              {priceUnlocked ? "Unlocked" : "Locked"}
            </span>
          </div>
          {pinError && (
            <p className="text-xs text-destructive mt-2">Incorrect PIN. Try again.</p>
          )}
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-lg shadow-primary/5">
          {loading ? (
            <div className="flex flex-col items-center gap-3 py-8">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Loading articles…</p>
            </div>
          ) : error ? (
            <div className="rounded-xl border border-de
            structive/30 bg-destructive/5 p-4 text-sm text-destructive text-center">
              {error}
            </div>
          ) : (
            <>
              {/* Search */}
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      if (searched) setSearched(false);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="e.g. CE1001"
                    className="w-full rounded-xl border border-input bg-background py-3 pl-10 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
                    autoFocus
                  />
                </div>
                <button
                  onClick={handleSearch}
                  disabled={!query.trim()}
                  className="rounded-xl bg-primary px-5 py-3 text-primary-foreground font-medium transition-all hover:opacity-90 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none"
                >
                  Search
                </button>
              </div>

              {/* Result */}
              {searched && (
                <div className="mt-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
                  {result ? (
                    <div className="rounded-xl bg-accent/40 p-5">
                      <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Article {query.toUpperCase()}
                      </p>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-lg bg-card p-4 text-center shadow-sm border border-border">
                          <p className="text-xs text-muted-foreground mb-1">Q.ty</p>
                          <p className="text-2xl font-bold text-foreground">
                            {isNaN(result.qty) ? "—" : result.qty}
                          </p>
                        </div>
                        <div className="rounded-lg bg-card p-4 text-center shadow-sm border border-border">
                          <p className="text-xs text-muted-foreground mb-1">Available</p>
                          <p className="text-2xl font-bold text-foreground">
                            {isNaN(result.avail) ? "—" : result.avail}
                          </p>
                        </div>
                        <div className="rounded-lg bg-card p-4 text-center shadow-sm border border-border">
                          <p className="text-xs text-muted-foreground mb-1">Price (€/mtr)</p>
                          {priceUnlocked ? (
                            <p className="text-2xl font-bold text-foreground">
                              €{isNaN(result.price) ? "—" : result.price.toFixed(2)}
                            </p>
                          ) : (
                            <p className="text-2xl font-bold tracking-widest text-muted-foreground">
                              • • •
                            </p>
                          )}
                        </div>
                      </div>
                      {result.content && (
                        <div className="mt-3 pt-3 border-t border-border flex justify-between items-center">
                          <p className="text-xs text-muted-foreground uppercase tracking-wider">Content</p>
                          <p className="text-sm font-medium text-foreground">{result.content}</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-4 text-center">
                      <p className="text-sm text-destructive">
                        No article found for "<span className="font-semibold">{query}</span>"
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Footer */}
              <p className="mt-4 text-center text-xs text-muted-foreground">
                {articleCount} articles loaded
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Index;