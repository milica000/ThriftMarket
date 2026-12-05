const JSON_PATH = "json/options.json";
let products = [];

window.onload = function () {
    renderNavigation();
    renderFooter();

    if (document.querySelector("#hero")) {
        renderHero();
    }

    if (document.querySelector("#products")) {
        fetch(JSON_PATH)
            .then(response => response.json())
            .then(data => {
                products = data;
                renderFilters(products);
                renderProducts(products);
                renderForm(products);
            })
            .catch(err => {
                document.querySelector("#products").innerHTML =
                    `<p class="text-danger text-center">Greška pri učitavanju proizvoda (${err.message}).</p>`;
            });
    }
};

function renderNavigation(targetSelector = "#list-menu", isFooter = false) {
    if (!isFooter) {
        document.querySelector(".logo-box").innerHTML = `
            <img src="img/logo.jpg" alt="Thrift Market logo" width="40" height="40" onerror="this.style.display='none'">
            <h1 class="h4 mb-0">Thrift Market</h1>
        `;
    }

    const links = [
        { text: "Početna", href: "index.html#hero" },
        { text: "Proizvodi", href: "index.html#products-section" },
        { text: "Poruči", href: "index.html#form-section" },
        { text: "O autoru", href: "autor.html" },
        { text: "Dokumentacija (PDF)", href: "dokumentacija.pdf", download: true },
        { text: "Preuzmi projekat (ZIP)", href: "dokumentacija.zip", download: true }
    ];

    let html = "";
    for (let i = 0; i < links.length; i++) {
        let link = links[i];

        if (!isFooter && link.download) {
            continue;
        }

        let targetAttr = link.target ? ` target="${link.target}" rel="noopener noreferrer"` : "";
        let downloadAttr = link.download ? ` download="${link.href}"` : "";

        html += `
            <li class="nav-item">
                <a class="nav-link ${isFooter ? "text-white px-2" : ""}" href="${link.href}"${targetAttr}${downloadAttr}>
                    ${link.text}
                </a>
            </li>
        `;
    }

    document.querySelector(targetSelector).innerHTML = html;
}

function formatPrice(cena) {
    return cena.toLocaleString("sr-RS") + " RSD";
}
function renderHero() {
    const slides = [
        {
            img: "img/hero3.jpg",
            naslov: "Nova kolekcija je stigla",
            opis: "Pronađi svoj unikatni stil među pažljivo biranim second-hand komadima po pristupačnim cenama.",
            dugmeTekst: "Pogledaj ponudu",
            dugmeLink: "#products-section"
        },
        {
            img: "img/hero2.jpg",
            naslov: "Održiva moda sa karakterom",
            opis: "Svaki komad garderobe je jedinstven. Osveži svoj garderober i podrži sporu modu.",
            dugmeTekst: "Istraži artikle",
            dugmeLink: "#products-section"
        },
        {
            img: "img/hero1.jpg",
            naslov: "Brza dostava na tvoju adresu",
            opis: "Izaberi omiljeni artikal u nekoliko klikova i poruči online bez čekanja.",
            dugmeTekst: "Poruči odmah",
            dugmeLink: "#form-section"
        }
    ];

    let indicatorsHtml = "";
    let slidesHtml = "";

    for (let i = 0; i < slides.length; i++) {
        let s = slides[i];
        let activeClass = i === 0 ? "active" : "";

        indicatorsHtml += `
            <button type="button" data-bs-target="#heroCarousel" data-bs-slide-to="${i}" 
                    class="${activeClass}" aria-label="Slajd ${i + 1}"></button>
        `;

        slidesHtml += `
            <div class="carousel-item ${activeClass}">
                <div class="hero-slide" style="background-image: linear-gradient(rgba(25, 53, 44, 0.68), rgba(25, 53, 44, 0.68)), url('${s.img}');">
                    <div class="container hero-content">
                        <h2 class="display-3 fw-bold mb-3">${s.naslov}</h2>
                        <p class="lead fs-4 mb-4">${s.opis}</p>
                        <a href="${s.dugmeLink}" class="btn btn-primary btn-lg px-4 py-3 fw-semibold shadow">
                            ${s.dugmeTekst}
                        </a>
                    </div>
                </div>
            </div>
        `;
    }

    document.querySelector("#hero").innerHTML = `
        <div id="heroCarousel" class="carousel slide carousel-fade" data-bs-ride="carousel" data-bs-interval="4000">
            <div class="carousel-indicators">
                ${indicatorsHtml}
            </div>
            <div class="carousel-inner">
                ${slidesHtml}
            </div>
            <button class="carousel-control-prev" type="button" data-bs-target="#heroCarousel" data-bs-slide="prev">
                <span class="carousel-control-prev-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Prethodni</span>
            </button>
            <button class="carousel-control-next" type="button" data-bs-target="#heroCarousel" data-bs-slide="next">
                <span class="carousel-control-next-icon" aria-hidden="true"></span>
                <span class="visually-hidden">Sledeći</span>
            </button>
        </div>
    `;
}

function renderFilters(list) {
    let kategorije = ["Sve"];
    for (let p of list) {
        if (!kategorije.includes(p.kategorija)) {
            kategorije.push(p.kategorija);
        }
    }

    let html = "";
    for (let kat of kategorije) {
        let activeClass = kat === "Sve" ? "active" : "";
        html += `
            <button type="button" class="btn btn-outline-success filter-btn rounded-pill ${activeClass}" data-cat="${kat}">
                ${kat}
            </button>
        `;
    }

    const filterBox = document.querySelector("#filter-controls");
    filterBox.innerHTML = html;

    const buttons = document.querySelectorAll(".filter-btn");
    for (let btn of buttons) {
        btn.addEventListener("click", function () {
            for (let b of buttons) {
                b.classList.remove("active");
            }
            this.classList.add("active");

            let izabrana = this.dataset.cat;
            if (izabrana === "Sve") {
                renderProducts(products);
            } else {
                let filtrirani = [];
                for (let p of products) {
                    if (p.kategorija === izabrana) {
                        filtrirani.push(p);
                    }
                }
                renderProducts(filtrirani);
            }
        });
    }
}

function renderProducts(list) {
    let html = "";

    for (let p of list) {
        html += `
            <div class="col-12 col-md-6 col-lg-4">
                <div class="product-card card h-500 shadow-sm">
                    <img src="${p.img}" alt="${p.name}" class="card-img-top">
                    <div class="product-info card-body d-flex flex-column">
                        <span class="product-category mb-1">${p.kategorija}</span>
                        <h3 class="card-title h5">${p.name}</h3>
                        <p class="card-text text-muted">${p.opis}</p>
                        <p class="product-price mt-auto mb-3">${formatPrice(p.cena)}</p>
                        <button type="button" class="btn btn-primary btn-order w-100" data-id="${p.id}">
                            Poruči
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    document.querySelector("#products").innerHTML = html;

    const orderButtons = document.querySelectorAll(".btn-order");
    for (let btn of orderButtons) {
        btn.addEventListener("click", function () {
            document.querySelector("#ddl-product").value = this.dataset.id;
            updateTotal();
            document.querySelector("#form-section").scrollIntoView({ behavior: "smooth" });
        });
    }
}

// ===================== 4. DROPDOWN (createDropdown) =====================
function createDropdown(list) {
    let optionsHtml = `<option value="0">-- Izaberi proizvod --</option>`;

    for (let p of list) {
        optionsHtml += `<option value="${p.id}">${p.name} (${formatPrice(p.cena)})</option>`;
    }

    return `
        <div class="form-group mb-3">
            <label class="form-label" for="ddl-product">Proizvod</label>
            <select id="ddl-product" class="form-select">${optionsHtml}</select>
            <span class="error-msg"></span>
        </div>
    `;
}

function renderForm(list) {
    let html = `
        <div class="form-group mb-3">
            <label class="form-label" for="txt-name">Ime i prezime</label>
            <input type="text" id="txt-name" class="form-control" placeholder="Petar Petrović">
            <span class="error-msg"></span>
        </div>

        <div class="form-group mb-3">
            <label class="form-label" for="txt-address">Adresa dostave</label>
            <input type="text" id="txt-address" class="form-control" placeholder="Bulevar Mihajla Pupina 10, Beograd">
            <span class="error-msg"></span>
        </div>

        ${createDropdown(list)}

        <div class="form-group mb-3">
            <label class="form-label" for="txt-note">Napomena (opciono)</label>
            <textarea id="txt-note" class="form-control" rows="2"></textarea>
        </div>

        <div class="form-group mb-3">
            <div class="form-check">
                <input type="checkbox" id="chk-terms" class="form-check-input">
                <label class="form-check-label" for="chk-terms">Slažem se sa uslovima kupovine</label>
            </div>
            <span class="error-msg"></span>
        </div>

        <p class="product-price mb-3" id="order-total">Ukupno: 0 RSD</p>
        <button type="submit" class="btn btn-primary btn-lg w-100">Pošalji porudžbinu</button>
    `;

    const form = document.querySelector("#order-form");
    form.innerHTML = html;

    document.querySelector("#ddl-product").addEventListener("change", updateTotal);

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        submitForm();
    });
}

function updateTotal() {
    let id = Number(document.querySelector("#ddl-product").value);

    let izabrani = null;
    for (let p of products) {
        if (p.id === id) {
            izabrani = p;
            break;
        }
    }

    let total = izabrani ? izabrani.cena : 0;
    document.querySelector("#order-total").textContent = "Ukupno: " + formatPrice(total);
}

function setError(inputId, message) {
    let input = document.querySelector("#" + inputId);
    let errorSpan = input.closest(".form-group").querySelector(".error-msg");
    errorSpan.textContent = message;
    input.classList.toggle("is-invalid", message !== "");
    return message === "";
}

function submitForm() {
    let name = document.querySelector("#txt-name").value.trim();
    let address = document.querySelector("#txt-address").value.trim();
    let productId = Number(document.querySelector("#ddl-product").value);
    let note = document.querySelector("#txt-note").value.trim();
    let terms = document.querySelector("#chk-terms").checked;

    const reName = /^[A-ZŠĐČĆŽ][a-zšđčćž]{2,}(\s[A-ZŠĐČĆŽ][a-zšđčćž]{2,})+$/;
    const reAddress = /^[A-Za-zŠĐČĆŽšđčćž0-9 .,\-\/]{5,}$/;

    let valid = true;
    valid = setError("txt-name", reName.test(name) ? "" : "Unesite ime i prezime (npr. Petar Petrović).") && valid;
    valid = setError("txt-address", reAddress.test(address) ? "" : "Unesite ispravnu adresu (min. 5 karaktera).") && valid;
    valid = setError("ddl-product", productId > 0 ? "" : "Izaberite proizvod iz liste.") && valid;
    valid = setError("chk-terms", terms ? "" : "Morate prihvatiti uslove kupovine.") && valid;

    const output = document.querySelector("#form-output");
    if (!valid) {
        output.innerHTML = "";
        return;
    }

    let izabrani = null;
    for (let p of products) {
        if (p.id === productId) {
            izabrani = p;
            break;
        }
    }

    output.innerHTML = `
        <div class="alert alert-success mb-0">
            <h4 class="alert-heading h5">Hvala, porudžbina je primljena!</h4>
            <p class="mb-1"><strong>Kupac:</strong> ${name}</p>
            <p class="mb-1"><strong>Adresa:</strong> ${address}</p>
            <p class="mb-1"><strong>Proizvod:</strong> ${izabrani.name}</p>
            ${note ? `<p class="mb-1"><strong>Napomena:</strong> ${note}</p>` : ""}
            <hr>
            <p class="mb-0 fw-bold">Ukupno za uplatu: ${formatPrice(izabrani.cena)}</p>
        </div>
    `;

    document.querySelector("#order-form").reset();
    updateTotal();
}
function renderFooter() {
    document.querySelector("#footer").innerHTML = `
        <div class="container">
            <ul id="footer-menu" class="nav justify-content-center mb-3"></ul>
            <p class="mb-1">&copy; ${new Date().getFullYear()} Trift Market. Sva prava zadržana.</p>
            <p class="mb-0">Novi Beograd, Srbija &middot; info@triftmarket.rs</p>
        </div>
    `;

    renderNavigation("#footer-menu", true);
    renderNavigation("#footer-menu", true);
}
