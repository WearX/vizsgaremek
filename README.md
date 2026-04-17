# Platera - Olasz Étterem Menedzsment Rendszer
![App Screenshot](https://i.postimg.cc/Sxgm3Kz8/Airbrush-OBJECT-REMOVER-1770017189358.png)
## Technológiai Stack
- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Express 5 + TypeScript
- **Adatbázis:** MariaDB 10
## Indítás Docker-rel
### Előfeltétel
- [Docker](https://www.docker.com/) és Docker Compose telepítve
### Lépések
```bash
git clone https://github.com/WearX/vizsgaremek.git
cd vizsgaremek
docker-compose up --build
```
Az alkalmazás elérhető: **http://localhost:8080**
### Szolgáltatások
| Szolgáltatás | Port | Leírás |
|---|---|---|
| Frontend | 8080 | React alkalmazás (nginx) |
| Backend | 3000 | REST API (Express) |
| Adatbázis | 3307 | MariaDB szerver |
### Leállítás
```bash
docker-compose down
```
Adatbázis törlésével együtt:
```bash
docker-compose down -v
```
## Teszt felhasználók
| Név | Email | Jelszó | Szerepkör |
|---|---|---|---|
| Giuseppe Manager | admin@platera.hu | admin123 | Admin |
| Mario Pincér | mario@platera.hu | waiter123 | Pincér |
| Luigi Pincér | luigi@platera.hu | waiter123 | Pincér |
| Antonio Séf | antonio@platera.hu | chef123 | Séf |
## Funkciók
- **Admin Dashboard:** Rendelések kezelése, személyzet kezelése, statisztikák
- **Pincér Dashboard:** Asztalok kezelése, rendelés felvétel, számlázás, számla osztás
- **Séf Dashboard:** Beérkező rendelések, állapot kezelés, valós idejű frissítés
- **Vendég nézet:** Étlap böngészés, étterem információk
