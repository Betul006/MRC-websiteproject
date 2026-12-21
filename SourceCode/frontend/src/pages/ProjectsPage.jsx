import { useEffect, useMemo, useState } from 'react';
import { InputAdornment, MenuItem, Paper, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PageHeader from '../components/PageHeader';
import ProjectCard from '../components/ProjectCard';
import Reveal from '../components/Reveal';
import { Loading, LoadError } from '../components/Loading';
import api, { errorMessage } from '../api';

/*
 * PROJELER SAYFASI (Figma: "Projeler")
 * Bütün projeler bir kez çekilir (GET /api/projects), filtreleme tarayıcıda yapılır:
 * arama kutusu + Category (sektör) + Year + Fair seçimleri.
 * useMemo: filtre değişmedikçe listeyi tekrar hesaplamaz (performans).
 */
const ALL = 'all';

// Listede geçen değerlerden seçenek listesi oluşturur (tekrarsız ve sıralı)
function uniqueValues(list, key) {
  return [...new Set(list.map((p) => p[key]).filter(Boolean))].sort();
}

// Figma'daki küçük "Kategori: Tümü ▾" kutuları
function FilterSelect({ label, value, onChange, options }) {
  return (
    <TextField
      select size="small" value={value} onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: 150 }} inputProps={{ 'aria-label': label }}
    >
      <MenuItem value={ALL}>{label}: All</MenuItem>
      {options.map((o) => <MenuItem key={o} value={o}>{label}: {o}</MenuItem>)}
    </TextField>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sector, setSector] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [fair, setFair] = useState(ALL);

  useEffect(() => {
    api.get('/projects').then((res) => setProjects(res.data)).catch((err) => setError(errorMessage(err)));
  }, []);

  const visible = useMemo(() => {
    if (!projects) return [];
    const q = search.trim().toLowerCase();
    return projects.filter((p) =>
      (!q || `${p.title} ${p.fairName || ''} ${p.sector || ''} ${p.city || ''}`.toLowerCase().includes(q))
      && (sector === ALL || p.sector === sector)
      && (year === ALL || String(p.year) === String(year))
      && (fair === ALL || p.fairName === fair));
  }, [projects, search, sector, year, fair]);

  return (
    <>
      <PageHeader crumb="PORTFOLIO / SELECTED WORK" title="Projects" subtitle="Browse completed work by sector, year or fair." />

      <div className="filter-bar">
        <TextField
          size="small" placeholder="Search projects" value={search} onChange={(e) => setSearch(e.target.value)}
          inputProps={{ 'aria-label': 'Search projects' }}
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        />
        {projects && (
          <>
            <FilterSelect label="Category" value={sector} onChange={setSector} options={uniqueValues(projects, 'sector')} />
            <FilterSelect label="Year" value={year} onChange={setYear} options={uniqueValues(projects, 'year').map(String)} />
            <FilterSelect label="Fair" value={fair} onChange={setFair} options={uniqueValues(projects, 'fairName')} />
          </>
        )}
      </div>

      {error && <LoadError message={error} />}
      {!projects && !error && <Loading />}
      {projects && visible.length === 0 && (
        <Paper sx={{ p: 4, textAlign: 'center' }}><Typography color="text.secondary">No projects match these filters.</Typography></Paper>
      )}
      <div className="card-grid">
        {visible.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 90}><ProjectCard project={p} /></Reveal>)}
      </div>
    </>
  );
}
