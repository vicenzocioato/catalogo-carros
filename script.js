
        const IMG = n => `https://loremflickr.com/640/430/car,automobile?lock=${n % 6 + 1}`;
        const cars = [
            ["Ford", "Ranger Limited", 2021, "Seminovo", 9000, "Diesel", "Automático", "4.0", 229900, "Curitiba"],
            ["Honda", "CR-V Touring", 2019, "Seminovo", 42000, "Flex", "Automático", "2.0", 149900, "Porto Alegre"],
            ["Audi", "TT Coupé", 2014, "Seminovo", 49000, "Gasolina", "Automático", "2.0 TFSI", 189900, "São Paulo"],
            ["Ford", "Mustang GT", 2016, "Seminovo", 22000, "Gasolina", "Automático", "5.0 V8", 329900, "São Paulo"],
            ["BMW", "X7 xDrive40i", 2023, "Novo", 0, "Gasolina", "Automático", "3.0 Turbo", 899900, "São Paulo"],
            ["Chevrolet", "Camaro SS", 2020, "Seminovo", 18000, "Gasolina", "Automático", "6.2 V8", 389900, "Campinas"],
            ["Toyota", "Hilux SRX", 2024, "Novo", 0, "Diesel", "Automático", "2.8", 329900, "Porto Alegre"],
            ["Mercedes-Benz", "Classe E 300", 2019, "Seminovo", 51000, "Gasolina", "Automático", "2.0 Turbo", 279900, "Curitiba"],
            ["Volkswagen", "Golf GTI", 2022, "Seminovo", 15000, "Gasolina", "Automático", "2.0 TSI", 219900, "Florianópolis"],
            ["Jeep", "Compass Longitude", 2023, "Novo", 0, "Flex", "Automático", "1.3 Turbo", 189900, "Porto Alegre"],
            ["Fiat", "Argo Drive", 2022, "Seminovo", 28000, "Flex", "Manual", "1.0", 64900, "Caxias do Sul"],
            ["Renault", "Duster Iconic", 2021, "Seminovo", 36000, "Flex", "Manual", "1.6", 84900, "Florianópolis"]
        ].map((a, i) => ({ id: i, brand: a[0], model: a[1], year: a[2], cond: a[3], km: a[4], fuel: a[5], gear: a[6], eng: a[7], price: a[8], city: a[9], img: IMG(i) }));

        const $ = s => document.querySelector(s), R = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
        const st = { q: '', brand: '', cond: '', fuel: '', gear: '', max: 400000, sort: 'rec', fav: new Set() };
        const uniq = k => [...new Set(cars.map(c => c[k]))].sort();

        $('#fBrand').innerHTML = '<option value="">Todas as marcas</option>' + uniq('brand').map(b => `<option>${b}</option>`).join('');
        document.querySelectorAll('.chips').forEach(el => {
            const f = el.dataset.f;
            el.innerHTML = ['Todos', ...uniq(f)].map((v, i) => `<button class="chip${i ? '' : ' on'}" data-v="${i ? v : ''}">${v}</button>`).join('');
            el.onclick = e => { const b = e.target.closest('.chip'); if (!b) return; el.querySelectorAll('.chip').forEach(x => x.classList.remove('on')); b.classList.add('on'); st[f] = b.dataset.v; render() };
        });
        $('#fBrand').onchange = e => { st.brand = e.target.value; render() };
        $('#fPrice').oninput = e => { st.max = +e.target.value; render() };
        $('#sort').onchange = e => { st.sort = e.target.value; render() };
        $('#fQ').oninput = e => { st.q = e.target.value.trim().toLowerCase(); render() };
        $('#clear').onclick = () => { Object.assign(st, { q: '', brand: '', cond: '', fuel: '', gear: '', max: 400000 }); $('#fQ').value = ''; $('#fBrand').value = ''; $('#fPrice').value = 400000; document.querySelectorAll('.chips').forEach(el => { el.querySelectorAll('.chip').forEach((x, i) => x.classList.toggle('on', !i)) }); render() };

        function render() {
            $('#pvOut').textContent = st.max >= 400000 ? 'sem limite' : R(st.max);
            let l = cars.filter(c => (!st.q || (c.brand + ' ' + c.model).toLowerCase().includes(st.q)) && (!st.brand || c.brand === st.brand) && (!st.cond || c.cond === st.cond) && (!st.fuel || c.fuel === st.fuel) && (!st.gear || c.gear === st.gear) && (st.max >= 400000 || c.price <= st.max));
            const s = st.sort;
            l.sort((a, b) => s === 'pa' ? a.price - b.price : s === 'pd' ? b.price - a.price : s === 'km' ? a.km - b.km : b.year - a.year || a.id - b.id);
            $('#cnt').textContent = l.length;
            $('#grid').innerHTML = l.length ? l.map(c => `<article class="card">
    <div class="ph"><img src="${c.img}" alt="${c.brand} ${c.model}" loading="lazy"><span class="tag${c.cond === 'Novo' ? ' new' : ''}">${c.cond}</span>
    <button class="fav${st.fav.has(c.id) ? ' on' : ''}" data-id="${c.id}" aria-label="Favoritar">${st.fav.has(c.id) ? '★' : '☆'}</button></div>
    <div class="cb"><h4>${c.brand} ${c.model}</h4><div class="yr">${c.year} · ${c.city}</div>
    <div class="spec"><span>Km: <b>${c.km ? c.km.toLocaleString('pt-BR') + ' km' : '0 km'}</b></span><span>Motor: <b>${c.eng}</b></span><span>Combustível: <b>${c.fuel}</b></span><span>Câmbio: <b>${c.gear}</b></span></div>
    <div class="pr"><strong>${R(c.price)}</strong><button class="btn" data-open="${c.id}">Ver detalhes</button></div></div></article>`).join('')
                : '<div class="empty"><b>Nenhum veículo encontrado.</b><br>Ajuste os filtros ou limpe a busca para ver todo o estoque.</div>';
        }
        $('#grid').onclick = e => {
            const f = e.target.closest('.fav'); if (f) { const id = +f.dataset.id; st.fav.has(id) ? st.fav.delete(id) : st.fav.add(id); render(); return }
            const o = e.target.closest('[data-open]'); if (o) openM(+o.dataset.open);
        };
        function openM(id) {
            const c = cars[id];
            $('#mbox').innerHTML = `<img src="${c.img}" alt="${c.brand} ${c.model}"><div class="mi"><button class="x" aria-label="Fechar">×</button>
  <h3>${c.brand} ${c.model}</h3><div style="color:var(--mut)">${c.year} · ${c.cond}</div>
  <dl><dt>Quilometragem</dt><dd>${c.km ? c.km.toLocaleString('pt-BR') + ' km' : '0 km'}</dd><dt>Motor</dt><dd>${c.eng}</dd><dt>Combustível</dt><dd>${c.fuel}</dd><dt>Câmbio</dt><dd>${c.gear}</dd><dt>Loja</dt><dd>${c.city}</dd></dl>
  <strong style="font-size:30px;letter-spacing:-1px">${R(c.price)}</strong>
  <p class="note">Catálogo ilustrativo: não é possível comprar ou reservar por este site.</p></div>`;
            $('#modal').classList.add('open');
        }
        const closeM = () => $('#modal').classList.remove('open');
        $('#modal').onclick = e => { if (e.target.id === 'modal' || e.target.closest('.x')) closeM() };
        document.onkeydown = e => { if (e.key === 'Escape') closeM() };
        document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.style.visibility = 'hidden' }, true);
        render();