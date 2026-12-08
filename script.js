    const PAGES = ['home', 'vibe-room', 'menu', 'about-us', 'contact'];
    let currentRoute = (document.querySelector('.page-view')?.id || 'page-home').replace('page-', '');
    const PAGE_FILES = { 'home': 'index.html', 'vibe-room': 'vibe-room.html', 'menu': 'menu.html', 'about-us': 'about-us.html', 'contact': 'contact.html' };

    const yearSpan = document.getElementById('year-span');
    if (yearSpan) {
      yearSpan.textContent = new Date().getFullYear();
    }

    /* --------------------------------------------------------------------------
       1. CLIENT-SIDE PAGE ROUTING & NAVBAR SCROLL BEHAVIOR
       -------------------------------------------------------------------------- */
    const navbar = document.getElementById('main-navbar');
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-menu-drawer');

    function updateNavbarAppearance() {
      const isHeroTop = currentRoute === 'home' && window.scrollY < 60;
      const isDarkHeaderTop = currentRoute === 'vibe-room' && window.scrollY < 160;
      if (isHeroTop || isDarkHeaderTop) {
        navbar.classList.remove('bg-cream/95', 'backdrop-blur-md', 'text-espresso', 'shadow-sm', 'border-b', 'border-oat');
        navbar.classList.add('text-white');
      } else {
        navbar.classList.remove('text-white');
        navbar.classList.add('bg-cream/95', 'backdrop-blur-md', 'text-espresso', 'shadow-sm', 'border-b', 'border-oat');
      }

      document.querySelectorAll('.nav-link').forEach(link => {
        const active = link.dataset.route === currentRoute;
        link.classList.toggle('text-terracotta', active);
        link.classList.toggle('font-bold', active);
      });
    }

    function scrollToElement(elementId) {
      const target = document.getElementById(elementId);
      if (!target) return;
      const offset = 78;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }

    function navigateTo(route, anchorId = null) {
      if (!PAGES.includes(route)) route = 'home';
      if (!document.getElementById(`page-${route}`)) {
        window.location.href = PAGE_FILES[route] + (anchorId ? `#${anchorId}` : '');
        return;
      }
      currentRoute = route;

      PAGES.forEach(page => {
        const el = document.getElementById(`page-${page}`);
        if (el) {
          el.classList.toggle('active-page', page === route);
        }
      });

      if (mobileDrawer && !mobileDrawer.classList.contains('hidden')) {
        mobileDrawer.classList.add('hidden');
        if (mobileBtn) mobileBtn.setAttribute('aria-expanded', 'false');
      }

      updateNavbarAppearance();

      if (anchorId) {
        setTimeout(() => scrollToElement(anchorId), 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }

      if (typeof observeReveals === 'function') {
        observeReveals();
      }
      if (route === 'menu' && typeof renderMenu === 'function') {
        renderMenu();
      }
    }

    window.navigateTo = navigateTo;
    window.scrollToElement = scrollToElement;

    document.querySelectorAll('[data-route]').forEach(el => {
      el.addEventListener('click', e => {
        const route = el.dataset.route;
        if (PAGES.includes(route)) {
          e.preventDefault();
          navigateTo(route);
        }
      });
    });

    if (mobileBtn && mobileDrawer) {
      mobileBtn.addEventListener('click', () => {
        const isHidden = mobileDrawer.classList.toggle('hidden');
        mobileBtn.setAttribute('aria-expanded', String(!isHidden));
      });
    }

    window.addEventListener('scroll', updateNavbarAppearance, { passive: true });
    window.addEventListener('hashchange', () => {
      const hashRoute = window.location.hash.replace('#', '');
      if (PAGES.includes(hashRoute) && hashRoute !== currentRoute) {
        navigateTo(hashRoute);
      }
    });

    /* --------------------------------------------------------------------------
       2. HERO CAROUSEL AUTOPLAY & DOTS
       -------------------------------------------------------------------------- */
    const heroSlides = document.querySelectorAll('.hero-slide');
    const heroDots = document.querySelectorAll('.hero-dot');
    let currentSlide = 0;

    function setHeroSlide(index) {
      if (!heroSlides.length) return;
      currentSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach((slide, idx) => slide.classList.toggle('active', idx === currentSlide));
      heroDots.forEach((dot, idx) => {
        const isActive = idx === currentSlide;
        dot.classList.toggle('w-8', isActive);
        dot.classList.toggle('bg-white', isActive);
        dot.classList.toggle('w-2.5', !isActive);
        dot.classList.toggle('bg-white/45', !isActive);
      });
    }

    heroDots.forEach(dot => {
      dot.addEventListener('click', () => {
        setHeroSlide(Number(dot.dataset.target));
      });
    });

    if (heroSlides.length > 1) {
      setInterval(() => setHeroSlide(currentSlide + 1), 5500);
    }

    /* --------------------------------------------------------------------------
       3. MULTI-CUISINE MENU DATA, FILTERS & RENDERING
       -------------------------------------------------------------------------- */
    const MENU_DATA = [
      {
        category: 'Italian',
        items: [
          { name: 'Chicken Basil Pesto Pasta', price: '₹599', veg: false, best: false, desc: 'Penne tossed in a fresh basil pesto sauce with grilled chicken. Nutty, herby, and creamy in every bite. A light yet flavorful pasta favorite.' },
          { name: 'Chicken Mac & Cheese Pasta', price: '₹599', veg: false, best: false, desc: 'Creamy, cheesy macaroni loaded with tender chicken. Rich, comforting, and perfectly baked to golden goodness. The ultimate cheesy indulgence with a protein punch.' },
          { name: 'Chicken Spaghetti Aglio E Olio', price: '₹599', veg: false, best: false, desc: 'Spaghetti tossed in garlic-infused olive oil with a hint of chili. Mixed with juicy chicken pieces for extra flavor. Simple, elegant, and full of aroma.' },
          { name: 'Chicken Alfredo Pasta', price: '₹599', veg: false, best: false, desc: 'Juicy chicken in classic alfredo sauce with penne or spaghetti. Creamy, rich, and loaded with protein. A fulfilling, feel-good plate' },
          { name: 'Chicken Spicy Creamy Rose Pasta', price: '₹599', veg: false, best: false, desc: 'Tender chicken tossed in creamy tomato-based rose sauce with a chili kick. Smooth and flavorful with a touch of spice. For those who like it bold and creamy.' },
          { name: 'Chicken Penne All\'arrabiata', price: '₹599', veg: false, best: false, desc: 'Penne pasta in a spicy tomato-based arrabbiata sauce. Tossed with tender chicken for added richness. A bold, zesty Italian classic with a meaty twist.' },
          { name: 'Veg Alfredo Pasta', price: '₹529', veg: true, best: true, desc: 'Creamy white sauce pasta made with butter, cheese, and a touch of garlic. Silky, indulgent, and comforting. Perfect for a warm, rich bite' },
          { name: 'Veg Spicy Creamy Rose Pasta', price: '₹529', veg: true, best: false, desc: 'A blend of spicy tomato and creamy sauce with fresh herbs and penne. Smooth, rich, and flavor-packed. A crowd-favorite with a little twist.' },
          { name: 'Veg Spaghetti Aglio E Olio', price: '₹529', veg: true, best: false, desc: 'Thin spaghetti sautéed with garlic, olive oil, and chili flakes. Light, flavorful, and aromatic. black olive, Minimalist yet deeply satisfying.' },
          { name: 'Veg Basil Pesto Pasta', price: '₹529', veg: true, best: false, desc: 'Pasta tossed in a vibrant blend of fresh basil leaf, olive oil, parmesan, and nuts. earthy, and packed with herby goodness. Ideal for those who prefer subtle yet bold flavors' },
          { name: 'Veg Mac & Cheese Pasta', price: '₹559', veg: true, best: false, desc: 'Classic macaroni pasta smothered in melted cheese sauce. Creamy, gooey, and oven-finished. Childhood favorite turned comfort king.' },
          { name: 'Veg Penne All\'arrabiata', price: '₹529', veg: true, best: false, desc: 'Penne pasta tossed in spicy, tomato sauce with herbs and garlic. Simple yet bold, with a fiery kick. Perfect for those who love heat in their bite.' },
          { name: 'Spicy Chicken Kheema Pizza [8 inches]', price: '₹699', veg: false, best: false, desc: 'Minced chicken cooked in Indian spices, topped on cheesy crust. A fusion bomb of flavor and heat. Spicy, juicy, and irresistible.' },
          { name: 'Smokey Bbq Chicken Pizza [8 inches]', price: '₹699', veg: false, best: false, desc: 'BBQ chicken chunks with caramelized onions and smoky sauce. Rich, bold, and slightly sweet. Perfect for those who love that BBQ kick.' },
          { name: 'Chicken Tikka Pizza [8 inches]', price: '₹699', veg: false, best: false, desc: 'Tender chicken tikka pieces on a spiced tomato base with onions and cheese. Fiery, tangy, and full of flavor. India’s favorite topping, pizza style.' },
          { name: 'Chicken Columbus Bold Pizza', price: '₹699', veg: false, best: false, desc: 'Signature veg pizza with spicy sauces, with chicken, mixed toppings, and extra cheese. Smoky, bold, and full of café character. A true favorite for pizza adventurers.' },
          { name: 'Hawaiian Chicken Pizza', price: '₹699', veg: false, best: false, desc: 'Chicken chunks, sweet pineapple, and cheese on a tangy base. Sweet meets savory in a tropical twist. Love it or hate it—it’s iconic' },
          { name: 'Pepperoni Pizza', price: '₹699', veg: false, best: false, desc: 'Classic chicken pepperoni layered over cheese and tomato sauce. Crispy, salty, and indulgent. An international staple, done café-style.' },
          { name: 'Sea Food Basil Pesto Pasta', price: '₹669', veg: false, best: false, desc: 'Fish preparation,Fresh prawns tossed in a herby basil pesto with parmesan and olive oil. Light, zesty, and aromatic. A refreshing coastal take on classic pasta.' },
          { name: 'Sea Food Alfredo Pasta', price: '₹669', veg: false, best: false, desc: 'A creamy, indulgent seafood Alfredo pasta tossed in a rich Parmesan sauce, loaded with shrimp, scallops, and tender calamari. Garnished with parsley and cracked black pepper for a luxurious, ocean-fresh taste.' },
          { name: 'Sea Food Spaghetti Aglio E Olio', price: '₹669', veg: false, best: false, desc: 'Seafood Spaghetti Aglio e Olio is a light, flavorful pasta tossed in fragrant garlic-infused olive oil, chili flakes, and parsley. Succulent shrimp, mussels, and squid elevate this classic Italian dish with a fresh, oceanic twist.' },
          { name: 'Sea Food Penne All\'arrabiata', price: '₹669', veg: false, best: false, desc: 'Seafood Penne All’arrabbiata is a bold, spicy Italian pasta tossed in a fiery tomato-garlic sauce, loaded with shrimp, calamari, and mussels. Its rich flavors and heat perfectly complement the tender seafood for a vibrant, irresistible dish.' },
          { name: 'Sea Food Spicy Creamy Rose Pasta', price: '₹669', veg: false, best: false, desc: 'A rich and velvety seafood pasta tossed in a luscious, spicy rose sauce, topped with shrimp, mussels, and squid for a burst of ocean-fresh flavor. Creamy yet vibrant, this indulgent dish strikes the perfect balance between heat and smoothness.' },
          { name: 'Sea Food Mac & Cheese Pasta', price: '₹669', veg: false, best: false, desc: 'Seafood mix folded into rich, cheesy pasta and baked to perfection. Creamy, hearty, and slightly indulgent. A fusion twist you didn’t know you needed.' },
          { name: 'Classic Italian Pizza [8 inches]', price: '₹619', veg: true, best: false, desc: 'Tomatoes, olives, capsicum, cheese, and herbs on thin crust. Light and aromatic with a Mediterranean soul. Ideal for clean, simple flavor lovers.' },
          { name: 'Farmer Fresh Pizza [8 inches]', price: '₹569', veg: true, best: false, desc: 'A medley of garden-fresh veggies with cheese and oregano. Crisp crust, loaded toppings, and a wholesome vibe. Freshness in every bite.' },
          { name: 'Queen Margherita Pizza [8 inches]', price: '₹499', veg: true, best: true, desc: 'Classic pizza with tomato base, fresh mozzarella, and basil. Simple, rich, and royally satisfying. An Italian original done to perfection.' },
          { name: 'Corns & Bellpepper Pizza [8 inches]', price: '₹519', veg: true, best: false, desc: 'Sweet corn and crunchy bell peppers on a cheesy, herbed base. Colorful, mild, and universally loved. Perfect for all ages.' },
          { name: 'Paneer Tikka Pizza [8 inches]', price: '₹619', veg: true, best: false, desc: 'Marinated paneer tikka cubes with onion, and masala sauce. Fusion at its finest with a smoky punch. Bold, cheesy, and desi at heart.' },
          { name: 'Columbus Bold Pizza [8 inches]', price: '₹619', veg: true, best: false, desc: 'Signature veg pizza with spicy sauces, mixed toppings, and extra cheese. Smoky, bold, and full of café character' },
          { name: 'Mexican Pizza', price: '₹619', veg: true, best: false, desc: 'Spicy jalapeños, onions, baby corn with cheese and chipotle sauce. Zesty, cheesy, and full of heat. A fiesta on your plate.' }
        ]
      },
      {
        category: 'Appetizers',
        items: [
          { name: 'Mozzarella Sticks', price: '₹479', veg: true, best: false, desc: 'Golden fried sticks oozing with melted mozzarella cheese. Crunchy shell with soft, cheesy center. Perfect for sharing.' },
          { name: 'Fully Loaded Nachos', price: '₹479', veg: true, best: true, desc: 'Crispy tortilla chips topped with cheese, jalapenos, salsa, and more. Bursting with flavor in every bite. A festive, sharable treat' },
          { name: 'Chilly Paneer Scallion', price: '₹449', veg: true, best: false, desc: 'Soft paneer cubes stir-fried with scallions and a spicy chili sauce. Bold, tangy, and bursting with flavor. A desi twist to a Chinese classic' },
          { name: 'Veg Spring Rolls', price: '₹449', veg: true, best: false, desc: 'Thin, crispy rolls stuffed with fresh veggies and subtle spices. Light, crunchy, and satisfying. A classic appetizer everyone loves.' },
          { name: 'Crispy Corn Salt & Pepper', price: '₹399', veg: true, best: false, desc: 'Crispy Corn Salt & Pepper is a crunchy, golden-fried snack tossed with aromatic garlic, crushed pepper, and chopped spring onions. It\'s a perfect blend of spice and crunch, ideal as a flavorful appetizer.' },
          { name: 'Chilli Coriander Mushroom', price: '₹479', veg: true, best: false, desc: '' },
          { name: 'Veg Manchuria', price: '₹419', veg: true, best: false, desc: 'Crispy vegetable balls tossed in a tangy, spicy Indo-Chinese sauce. Crunchy, flavorful, and packed with punch. Perfect for spice lovers.' },
          { name: 'Garlic Crostini', price: '₹325', veg: true, best: false, desc: 'Crunchy toasted bread rubbed with roasted garlic and herbs. Perfectly crisp with a rich garlic aroma. A simple, elegant bite.' },
          { name: 'Potato Wedges', price: '₹325', veg: true, best: false, desc: 'Thick-cut potato wedges seasoned and baked to golden perfection. Soft inside, crispy outside with a hint of spice. Comfort food that never disappoints.' },
          { name: 'Peri Peri French Fries', price: '₹325', veg: true, best: false, desc: 'Spicy, tangy fries tossed in fiery peri peri seasoning. Bold, zesty, and irresistible. For those who like a little kick.' },
          { name: 'Chilly Bbabycorn', price: '₹440', veg: true, best: false, desc: '' },
          { name: 'Plain French Fries', price: '₹299', veg: true, best: false, desc: 'Classic golden fries, crispy on the outside and soft inside. Perfectly salted for that simple, addictive crunch. A timeless starter for any mood' },
          { name: 'Chilli Chicken Scallion', price: '₹559', veg: false, best: false, desc: 'Soft chicken bites stir-fried with scallions and chili sauce. Spicy, savory, and mouthwatering. A classic Indo-Chinese delight' },
          { name: 'Buffalo Chicken Wings', price: '₹559', veg: false, best: false, desc: 'Juicy chicken wings tossed in spicy buffalo sauce. Crispy, tangy, and finger-licking good. Perfect for game day or anytime' },
          { name: 'Devil Chicken (spicy)', price: '₹559', veg: false, best: false, desc: 'Fiery chicken bites marinated in intense spices devil sauce and fried crisp. Bold heat and deep flavors. Not for the faint-hearted.' },
          { name: 'Chicken Spring Roll', price: '₹559', veg: false, best: false, desc: 'Crispy rolls filled with seasoned chicken and veggies. Light, crunchy, and packed with flavor. Perfect as a starter or snack.' },
          { name: 'Hot Basil Chicken', price: '₹559', veg: false, best: false, desc: 'Stir-fried chicken with fresh basil and a spicy garlic sauce. Aromatic, spicy, and fresh. A flavorful fusion.' },
          { name: 'Hakka Bell Pepper Chicken', price: '₹559', veg: false, best: false, desc: 'Tender chicken tossed with crunchy bell peppers and bold spices. Juicy, vibrant, and full of zest. A colorful appetizer with a punch' },
          { name: 'Bezzing Chicken', price: '₹559', veg: false, best: false, desc: 'Tender chicken pieces tossed in a tangy, spicy Indo-Chinese sauce. Full of flavor, juicy, and bold. Great for spice seekers.' },
          { name: 'Hong-kong Chicken Wigs', price: '₹559', veg: false, best: false, desc: '' },
          { name: 'Cilantro Chicken', price: '₹559', veg: false, best: false, desc: '' },
          { name: 'Butter Garlic Fish', price: '₹619', veg: false, best: false, desc: 'Pan-seared fish cooked in rich butter and garlic sauce. Smooth, buttery, and full of flavor. A luxurious seafood starter' },
          { name: 'Butter Garlic Prawns', price: '₹619', veg: false, best: false, desc: 'Prawns cooked in a luscious butter garlic sauce. Rich, creamy, and full of flavor. A decadent seafood treat' },
          { name: 'Flaky Fish & Crisps', price: '₹619', veg: false, best: false, desc: 'Lightly battered fish fillets with crispy potato crisps. Crunchy outside, tender inside with a hint of spice. A seafood classic.' },
          { name: 'Loose Prawns', price: '₹619', veg: false, best: false, desc: 'Succulent prawns cooked with spices and herbs, served loose. Juicy, flavorful, and easy to eat. Perfect seafood indulgence' },
          { name: 'Singapore Prawns', price: '₹619', veg: false, best: false, desc: 'Prawns cooked in spicy, tangy Singapore-style sauce with peppers. Bold, vibrant, and full of zest. A feast for the senses.' },
          { name: 'Fish In Hot Basil', price: '₹619', veg: false, best: false, desc: 'Spicy fish fillets stir-fried with fresh basil and chilies. Aromatic, spicy, and tantalizing. A seafood dish with a punch' }
        ]
      },
      {
        category: 'Beverages',
        items: [
          { name: 'Virgin Pina Colada', price: '₹329', veg: true, best: false, desc: 'Creamy pineapple and coconut blended to perfection. Smooth, tropical, and alcohol-free. A perfect vacation in a glass.' },
          { name: 'Big Bull Mango Bellini', price: '₹399', veg: true, best: false, desc: 'Sweet mango puree with a fizzy, sparkling finish. Rich, fruity, and delightfully bubbly. A mango lover’s sparkling dream.' },
          { name: 'Cranberry Punch', price: '₹329', veg: true, best: false, desc: 'Tart cranberry flavors blended with a citrus punch. Vibrant, tangy, and refreshingly bold. A cooler that wakes up your taste buds.' },
          { name: 'Blue Lagoon', price: '₹329', veg: true, best: false, desc: 'A vibrant blend of blue curacao flavor with a refreshing citrus kick. Cool, tangy, and perfect to beat the heat. A tropical twist that brightens your day' },
          { name: 'Green Apple Mojito', price: '₹329', veg: true, best: false, desc: 'Crisp green apple with minty mojito freshness. Tart and invigorating with a fruity twist. A zesty refresher for any time.' },
          { name: 'Columbus Special Mojito', price: '₹329', veg: true, best: false, desc: 'Our signature mojito with a secret blend of fresh ingredients. Unique, refreshing, and bursting with flavor. A mojito experience you won’t forget.' },
          { name: 'Coffee Mojito', price: '₹329', veg: true, best: false, desc: 'A bold mix of rich coffee and zesty mojito flavors. Energizing and refreshing, with a hint of mint. The perfect pick-me-up for coffee lovers.' },
          { name: 'Raspberry Mojito', price: '₹329', veg: true, best: false, desc: 'Juicy raspberries combined with lime and mint. Sweet, tart, and perfectly refreshing. A colorful mojito with a berry punch.' },
          { name: 'Virgin Mojito', price: '₹329', veg: true, best: false, desc: 'Classic mojito with fresh mint, lime, and soda. Light, crisp, and alcohol-free. The ultimate refresher anytime, anywhere.' },
          { name: 'Orange Twist Mojito', price: '₹329', veg: true, best: false, desc: 'Zesty orange juice meets the classic mojito mix. Bright, tangy, and refreshing. A citrusy twist on your favorite cooler.' },
          { name: 'Watermelon Mojito', price: '₹329', veg: true, best: false, desc: 'Sweet watermelon blended with minty mojito goodness. Juicy, cool, and perfectly hydrating. A refreshing treat for warm days.' },
          { name: 'Blueberry Mojito', price: '₹329', veg: true, best: false, desc: 'Burst of fresh blueberries mixed with mojito’s zing. Sweet, tart, and delightfully cool. A fruity mojito variation you’ll love' },
          { name: 'Kiwi Lemonade', price: '₹329', veg: true, best: false, desc: 'Tangy lemonade blended with sweet, tart kiwi. Bright, fruity, and incredibly refreshing. A tropical burst of flavor in every sip.' },
          { name: 'Peach Mojito', price: '₹329', veg: true, best: false, desc: 'Juicy peach flavors meet classic mojito mint and lime. Sweet, cool, and delightfully fruity. A summer favorite with a twist.' },
          { name: 'Strawberry Mojito', price: '₹329', veg: true, best: false, desc: 'Fresh strawberries mixed with cool mint and lime. Sweet, juicy, and refreshing. A classic mojito with a fruity flair.' },
          { name: 'Passion Fruit Mojito', price: '₹329', veg: true, best: false, desc: 'Exotic passion fruit with classic mojito flavors. Sweet, tangy, and irresistibly fresh. A tropical mojito delight.' },
          { name: 'Nutella Brownie Shake', price: '₹399', veg: true, best: false, desc: 'Nutella and brownie meet in this luscious, decadent shake. Smooth, chocolaty, and full of texture. A double treat for dessert lovers.' },
          { name: 'Banana Almond Shake', price: '₹399', veg: true, best: false, desc: 'Fresh bananas blended with roasted almonds and milk. Naturally sweet, nutty, and wholesome. A healthy shake that doesn’t compromise on taste.' },
          { name: 'Chocolate Brownie Shake', price: '₹399', veg: true, best: false, desc: 'Chunks of brownie blended with chocolate and cream. Thick, rich, and absolutely indulgent. Dessert and shake, all in one glass.' },
          { name: 'Chocolate Shake', price: '₹399', veg: true, best: false, desc: 'Rich chocolate mixed into a creamy, smooth shake. Indulgent and deeply satisfying. A must-try for every chocoholic.' },
          { name: 'Strawberry Shake', price: '₹399', veg: true, best: false, desc: 'Sweet strawberries blended into a silky, chilled shake. Light, fruity, and loved by all ages. A classic sip of summer.' },
          { name: 'Oreo Shake', price: '₹399', veg: true, best: false, desc: 'Crushed Oreos swirled into a rich, creamy shake. Perfectly balanced with cookie chunks and sweetness. A playful and delicious treat.' },
          { name: 'Blackcurrant Shake', price: '₹399', veg: true, best: false, desc: 'Tangy blackcurrant blended into a frosty, sweet shake. Vibrant in flavor and uniquely refreshing. A berry burst in every gulp.' },
          { name: 'Mango Shake', price: '₹399', veg: true, best: false, desc: 'A tropical blend of ripe mangoes and chilled milk. Creamy, refreshing, and full of fruity flavor. A seasonal favorite that’s hard to resist.' },
          { name: 'Kitkat Shake', price: '₹399', veg: true, best: false, desc: 'Crunchy KitKat blended into a thick chocolatey shake. Fun, crispy, and full of nostalgia. Break it, sip it, love it!' },
          { name: 'Mango Smoothie', price: '₹399', veg: true, best: false, desc: 'Fresh, juicy mangoes blended into a velvety delight. Sweet, tropical, and perfect for mango lovers. A refreshing burst of summer in every sip.' },
          { name: 'Banana Smoothie', price: '₹379', veg: true, best: false, desc: 'Classic banana goodness in a creamy, refreshing blend. Naturally sweet and packed with potassium. Perfect for a quick, healthy boost.' },
          { name: 'Dry Fruit Smoothie', price: '₹399', veg: true, best: false, desc: 'A nutrient-packed blend of assorted dry fruits. Rich, flavorful, and energizing. Ideal for a wholesome snack or meal supplement.' },
          { name: 'Avocado Smoothie', price: '₹399', veg: true, best: false, desc: 'Creamy, rich avocado blended to perfection. Nutritious and delightfully smooth with a subtle sweetness. A wholesome treat that energizes you.' },
          { name: 'Avocado Juice', price: '₹429', veg: true, best: false, desc: 'Creamy, smooth avocado blended into a refreshing drink. Rich in nutrients and deliciously satisfying. A wholesome treat for a healthy lifestyle.' }
        ]
      },
      {
        category: 'Hot & Cold Beverages',
        items: [
          { name: 'Cafe Mocha', price: '₹299', veg: true, best: false, desc: 'Espresso meets rich chocolate in this creamy drink. Topped with milk foam for a sweet caffeine fix. The perfect harmony of coffee and cocoa.' },
          { name: 'Irish Black Coffee', price: '₹299', veg: true, best: false, desc: 'Strong black coffee with a hint of Irish whiskey. Bold and warming with a subtle kick. Ideal for cozy evenings.' },
          { name: 'Cappuccino', price: '₹289', veg: true, best: true, desc: 'Espresso topped with frothy steamed milk. Creamy, airy, and perfectly balanced. A classic favorite for any time of day.' },
          { name: 'Nutella Hot Chocolate', price: '₹419', veg: true, best: false, desc: 'Decadent mix of hot chocolate and Nutella. Smooth, chocolaty, and absolutely indulgent. Perfect for dessert lovers in a cup.' },
          { name: 'Hot Chocolate', price: '₹399', veg: true, best: true, desc: 'Rich and velvety chocolate blended with steamed milk. Comfort in a cup for chocolate lovers.' },
          { name: 'Lotus Spread Latte', price: '₹399', veg: true, best: true, desc: 'Espresso blended with creamy milk and Lotus Biscoff spread. Sweet, spiced, and biscuit-y in flavor. A dessert-like drink for true indulgence.' },
          { name: 'Cafe Latte', price: '₹299', veg: true, best: false, desc: 'Smooth espresso layered with steamed milk. Mild, creamy, and delightfully balanced. Great for those who love their coffee mellow' },
          { name: 'Flavoured Coffees', price: '₹329', veg: true, best: false, desc: '(Cinnamon/Hazelnut/Vanilla)' },
          { name: 'Americano', price: '₹259', veg: true, best: false, desc: 'Espresso diluted with hot water for a lighter brew. Smooth, simple, and easy to enjoy. Perfect for those who prefer drip-style coffee.' },
          { name: 'Columbus Classic Cold Coffee', price: '₹339', veg: true, best: true, desc: 'A chilled blend of coffee, milk, and a hint of sweetness. Smooth, creamy, and refreshingly bold. Our signature cold brew delight.' },
          { name: 'Mocha Cold Coffee', price: '₹329', veg: true, best: false, desc: 'Coffee and chocolate blended into a chilled, creamy drink. Bold and sweet in perfect balance. A mocha lover’s dream over ice.' },
          { name: 'Nutella Cold Coffee', price: '₹399', veg: true, best: false, desc: 'Cold coffee meets creamy Nutella in this indulgent blend. Nutty, chocolaty, and luxuriously smooth. A sweet treat with a caffeine boost.' },
          { name: 'Oreo Cold Coffee', price: '₹399', veg: true, best: false, desc: 'Crunchy Oreos blended into a cold coffee base. Creamy, chocolatey, and irresistibly fun. A playful twist on classic cold brew.' },
          { name: 'Brownie Cold Coffee', price: '₹399', veg: true, best: false, desc: 'Chilled coffee loaded with brownie chunks and chocolate. Thick, decadent, and deeply satisfying. A dessert-in-a-glass experience.' },
          { name: 'Choco Frappe', price: '₹369', veg: true, best: false, desc: 'A frosty chocolate shake blended with coffee. Rich, creamy, and perfect for chocolate lovers. Dessert and caffeine in one glass.' },
          { name: 'Flavoured Frappe', price: '₹339', veg: true, best: false, desc: 'Cinnamon/Hazelnut/Vanilla) Icy frappe with a flavorful twist of your choice. Light, refreshing, and aromatic. A cool sip with a kick of personality.' },
          { name: 'Cranberry Coffee', price: '₹299', veg: true, best: false, desc: 'Unique blend of tart cranberry flavor with robust coffee. Fruity, tangy, and energizing. A refreshing twist for adventurous coffee lovers.' },
          { name: 'Iced Americano', price: '₹239', veg: true, best: false, desc: 'Classic americano diluted with ice-cold water and ice cubes. Light, smooth, and invigorating. A refreshing way to enjoy your favorite black coffee.' },
          { name: 'Iced Mocha', price: '₹279', veg: true, best: false, desc: 'Decadent mix of chocolate and espresso served cold with milk. Sweet, rich, and indulgent. A dessert and coffee in one refreshing glass.' },
          { name: 'Iced Latte', price: '₹249', veg: true, best: false, desc: 'Creamy milk blended with chilled espresso over ice. Smooth, rich, and satisfying. A cool, mellow coffee treat for any time of day.' },
          { name: 'Fresh Lime Soda', price: '₹199', veg: true, best: false, desc: 'Sparkling soda with a burst of fresh lime juice. Light, zesty, and invigorating. The ultimate thirst quencher.' }
        ]
      },
      {
        category: 'Fried Rice & Noodles',
        items: [
          { name: 'Chicken Manchow Rice', price: '₹359', veg: false, best: false, desc: 'Flavorful fusion dish made with spicy stir-fried rice tossed in a rich, garlicky soy-based sauce and mixed with tender chicken pieces. It\'s garnished with spring onions and served hot with a side of crispy fried noodles for added crunch.' },
          { name: 'Non Veg Hakka Style Noodles', price: '₹379', veg: false, best: false, desc: 'Stir-fried noodles tossed with shredded chicken, veggies, and soy sauce. Balanced, slightly spicy, and full of wok-fresh taste. Your go-to for a hearty noodle fix.' },
          { name: 'Veg Singapore Noodles', price: '₹329', veg: true, best: true, desc: 'Noodles tossed with curry powder, light turmeric powder veggies, and a touch of chili. Bright, bold, and full of texture and color. Asian-inspired with a desi soul.' },
          { name: 'Veg Hakka Style Noodles', price: '₹329', veg: true, best: false, desc: 'Thin noodles stir-fried with cabbage, carrots, and peppers in a light soy sauce. Perfectly balanced with a mild kick and street-style flavor. A comfort classic that’s never boring.' },
          { name: 'Veg Mongolian Rice', price: '₹329', veg: true, best: false, desc: 'Aromatic rice tossed with Mongolian-style spicy sauce and sautéed vegetables. Smoky and rich in flavor, with that signature wok taste. A solid veg option with bold personality.' },
          { name: 'Schezwan Noodles', price: '₹329', veg: true, best: false, desc: 'Fiery wok-tossed noodles cooked in bold Schezwan sauce. Loaded with crunchy vegetables and spicy flavors. A perfect pick for lovers of heat and zest.' },
          { name: 'Non-veg Schezwan Noodles', price: '₹359', veg: false, best: false, desc: 'Juicy chicken tossed with noodles in rich Schezwan sauce. Packed with bold spices and stir-fried veggies. A hearty, spicy meal with an Indo-Chinese punch.' },
          { name: 'Non-veg Schezwan Rice', price: '₹379', veg: false, best: false, desc: 'Juicy chicken tossed into spicy Schezwan rice with veggies. Full of flavor, spice, and a hearty bite. Ideal for lovers of Indo-Chinese heat.' },
          { name: 'Chicken Mongolian Rice', price: '₹359', veg: false, best: false, desc: 'Tender chicken cooked in Mongolian-style sauce, served over fried rice. smoky, spicy, and protein-packed. A fiery, full-flavor bowl for meat lovers.' },
          { name: 'Chicken Singapore Noodles', price: '₹329', veg: false, best: false, desc: 'Thin noodles tossed in a mildly spiced curry sauce with juicy chicken strips. Savory, slightly sweet, and full of flavor. A must-try if you\'re in the mood for something different' },
          { name: 'Chicken Mexican Fried Rice', price: '₹379', veg: false, best: false, desc: '' },
          { name: 'Chicken Brown Garlic Fried Rice', price: '₹379', veg: false, best: false, desc: '' },
          { name: 'Egg Manchow Rice', price: '₹299', veg: false, best: false, desc: 'Wok-tossed rice infused with Egg ,garlic, soy sauce, and bold Manchow spices. Loaded with crunchy stir-fried veggies and Indo-Chinese flair. A spicy, comforting pick for street food lovers.' },
          { name: 'Veg Manchow Rice', price: '₹329', veg: true, best: false, desc: 'Wok-tossed rice infused with garlic, soy sauce, and bold Manchow spices. Loaded with crunchy stir-fried veggies and Indo-Chinese flair. A spicy, comforting pick for street food lovers.' },
          { name: 'Mexican Fried Rice', price: '₹329', veg: true, best: false, desc: '' },
          { name: 'Schezwan Rice', price: '₹329', veg: true, best: false, desc: 'Spicy and aromatic rice tossed with Schezwan sauce and crisp veggies. Perfectly wok-tossed for that smoky street-style flavor. A fiery favorite for those who love bold heat.' },
          { name: 'Brown Garlic Fried Rice', price: '₹329', veg: true, best: false, desc: '' }
        ]
      },
      {
        category: 'Soups',
        items: [
          { name: 'Veg Cheesy Broccoli Soup', price: '₹395', veg: true, best: false, desc: 'A creamy, comforting soup made with tender broccoli and rich, melted cheese. Perfectly seasoned for a hearty, indulgent flavor in every warm spoonful.' },
          { name: 'Lemon Coriander Soup', price: '₹359', veg: true, best: false, desc: '' },
          { name: 'Veg Creamy Sweet Corn Soup', price: '₹359', veg: true, best: false, desc: 'Velvety smooth and richly creamy, this sweet corn soup blends the natural sweetness of fresh corn kernels with a subtle hint of cream and butter. Garnished with finely chopped veggies and a sprinkle of black pepper for a comforting, hearty treat.' },
          { name: 'Veg Suan La Tang ( Hot & Spice Soup)', price: '₹359', veg: true, best: false, desc: 'A flavorful Indo-Chinese soup with a perfect blend of spicy and tangy notes. Packed with fresh vegetables, ginger, garlic, and aromatic seasonings. A warm, zesty bowl that awakens your taste buds with every sip.' },
          { name: 'Veg Indo Chow Soup', price: '₹359', veg: true, best: false, desc: 'A fusion delight, this soup combines the robust Flavors of Indo-Chinese cuisine with fresh garden vegetables. Slightly tangy, mildly spicy, and loaded with crunchy noodles, it’s a perfect balance of taste and texture.' },
          { name: 'Veg Mexican Tortilla Chips Soup', price: '₹359', veg: true, best: false, desc: 'A vibrant and zesty soup inspired by Mexican Flavors, featuring a spicy tomato base, tender veggies, and crispy tortilla chips on top. Finished with a squeeze of lime and fresh coriander for a refreshing kick.' },
          { name: 'Veg Tom-yum Soup', price: '₹359', veg: true, best: false, desc: '' },
          { name: 'Chicken Sweet Corn Soup', price: '₹395', veg: false, best: false, desc: 'Creamy and indulgent, this soup combines the sweetness of corn with shredded chicken chunks, all enveloped in a luscious cream base. A rich, hearty option perfect for any season.' },
          { name: 'Seafood Tom-yum', price: '₹449', veg: false, best: false, desc: '' },
          { name: 'Chicken Mexican Tortilla Chips Soup', price: '₹429', veg: false, best: false, desc: 'Inspired by Mexican cuisine, this soup features a robust tomato base with chicken chunks, veggies, and crispy tortilla chips. Finished with fresh coriander and a lime wedge to add zest and freshness.' },
          { name: 'Chicken Suan La Tang ( Hot & Spice Soup)', price: '₹429', veg: false, best: false, desc: 'A fiery and tangy Chinese soup that combines shredded chicken with chili, vinegar, and aromatic spices. Bold and invigorating, it’s perfect for those who love a spicy kick' },
          { name: 'Chicken Indo Chow Soup', price: '₹429', veg: false, best: false, desc: 'A spicy, tangy Indo-Chinese classic loaded with tender chicken strips and fresh veggies in a Savory broth. Balanced with a hint of chili and soy, it offers an exciting burst of flavors.' },
          { name: 'Tom-yum Soup', price: '₹439', veg: false, best: false, desc: '' }
        ]
      },
      {
        category: 'Asian',
        items: [
          { name: 'Chicken Thai Green Curry With Steamed Rice', price: '₹659', veg: false, best: false, desc: 'Juicy chicken in creamy green curry with basil, lemongrass, and coconut milk. Balanced spice and full of flavor. Comforting Thai soul food' },
          { name: 'Chicken Thai Red Curry With Steamed Rice', price: '₹499', veg: false, best: false, desc: 'Spicy red coconut curry with tender chicken and Thai herbs. Warm, bold, and beautifully aromatic. A fiery dish for serious flavor fans.' },
          { name: 'Veg Thai Green Curry With Steamed Rice', price: '₹569', veg: true, best: true, desc: 'A fragrant blend of Thai herbs, veggies, and coconut milk. Mild and creamy with layers of earthy flavor. Served with soft steamed rice for a light yet rich meal' },
          { name: 'Veg Thai Red Curry With Steamed Rice', price: '₹569', veg: true, best: false, desc: 'Veggies in a fiery red curry base with a coconut milk finish. Spicy, aromatic, and comforting. Pairs perfectly with fluffy rice.' },
          { name: 'Sea Food Thai Green Curry With Steamed Rice', price: '₹699', veg: false, best: false, desc: 'Prawns or fish simmered in a creamy green curry with Thai herbs and coconut milk. Aromatic, mildly spiced, and rich in flavor. Served with steamed rice for a light, coastal comfort meal' },
          { name: 'Sea Food Thai Red Curry With Steamed Rice', price: '₹699', veg: false, best: false, desc: 'Fish preparation,Seafood cooked in spicy red curry with bell peppers, basil, and coconut cream. Fiery, fragrant, and bold on the palate. A must-try for seafood lovers who like it hot.' },
          { name: 'Teriyaki Chicken Bao', price: '₹549', veg: false, best: false, desc: 'Fluffy bao buns filled with tender teriyaki chicken chunks. Sweet, salty, and melts in your mouth. A handheld snack with bold Asian vibes' },
          { name: 'Chicken Dim Sum', price: '₹549', veg: false, best: false, desc: 'Juicy minced chicken wrapped in delicate dumpling sheets, steamed to perfection. Served with spicy dipping sauce. A soft, savory bite packed with flavor.' },
          { name: 'Veg Bao', price: '₹489', veg: true, best: false, desc: 'Pillowy bao buns stuffed with stir-fried veggies in sweet-spicy sauce. Soft, juicy, and fun to eat. Asian street food with a vegetarian heart.' },
          { name: 'Veg Dim Sum', price: '₹469', veg: true, best: false, desc: 'Soft steamed dumplings filled with finely chopped veggies and Asian spices. Delicate, healthy, and dipped best in spicy sauces. Perfect light bite for dumpling lovers.' }
        ]
      },
      {
        category: 'Rice Bowls & Rice Platters',
        items: [
          { name: 'Kung Pao Chicken Rice', price: '₹529', veg: false, best: false, desc: 'Spicy, tangy chicken stir-fried with peanuts, peppers, and chili in a classic Kung Pao sauce. Served on a bed of egg fried rice for a perfect fusion of textures. A fiery Indo-Chinese favorite.' },
          { name: 'Chicken Manchurian Rice', price: '₹549', veg: false, best: false, desc: 'Crispy chicken balls tossed in a savory, tangy Manchurian sauce. Served with egg fried rice for a flavorful, satisfying dish. Perfect for fans of Indo-Chinese spice and flavor.' },
          { name: 'Chicken Butter Masala With Jeera Rice Bowl', price: '₹519', veg: false, best: true, desc: 'Tender chicken cooked in a creamy, buttery tomato gravy, rich with spices. Served with fragrant, cumin-infused jeera rice for the perfect balance. A comforting classic that never goes out of style' },
          { name: 'Patiala Chicken With Jeera Rice Bowl', price: '₹529', veg: false, best: false, desc: 'Succulent chicken pieces cooked in a traditional Patiala-style curry, rich and flavorful. Paired with aromatic jeera rice to complete this hearty meal. A royal treat with bold Punjabi flavors.' },
          { name: 'Veg Manchurian Rice', price: '₹499', veg: true, best: false, desc: 'Crispy vegetable Manchurian balls tossed in tangy Indo-Chinese sauce, served over veg fried rice. A perfect blend of textures and flavors that’s both comforting and exciting. Ideal for a quick, delicious meal' },
          { name: 'Cottage Cheese Spinach With Jeera Rice', price: '₹499', veg: true, best: false, desc: '' },
          { name: 'Paneer Makhanwala With Jeera Rice', price: '₹499', veg: true, best: false, desc: 'Soft paneer cubes cooked in a rich, buttery tomato makhanwala gravy, served with fragrant jeera rice. Creamy, mildly spiced, and deeply satisfying. A classic favorite for paneer lovers.' },
          { name: 'Cajun Spice Grill Chicken With Pilaf', price: '₹529', veg: false, best: false, desc: 'Tender grilled chicken coated in spicy Cajun seasoning, served with pilaf rice. A fiery and flavorful dish that’s both hearty and satisfying. Perfect for lovers of bold, Southern-inspired cuisine' },
          { name: 'Jamaican Jerk Chicken Steak With Pilaf', price: '₹529', veg: false, best: false, desc: 'Spicy and smoky Jamaican jerk chicken paired with aromatic pilaf rice. Bold flavors with a tropical twist that excite your palate. Ideal for those craving a vibrant, savory meal.' },
          { name: 'Cottage Cheese Steak With Pilaf', price: '₹499', veg: true, best: false, desc: 'Grilled cottage cheese steak served with fragrant, buttery pilaf rice. A hearty, flavorful combination that satisfies every bite. Perfect for a wholesome vegetarian meal' }
        ]
      },
      {
        category: 'Burgers & Sandwiches',
        items: [
          { name: 'Club Sandwich', price: '₹499', veg: true, best: false, desc: 'Layered with veggies, cheese, and creamy mayo in toasted bread. Hearty, fresh, and stacked for a filling bite. A café-style classic done right.' },
          { name: 'Peppy Paneer Sandwich', price: '₹459', veg: true, best: false, desc: 'Grilled sandwich stuffed with spiced paneer, veggies, and zesty sauces. Crispy on the outside, cheesy and flavorful inside. A perfect desi sandwich with a bold twist.' },
          { name: 'Classic Italian Sandwich', price: '₹459', veg: true, best: false, desc: 'Loaded with grilled vegetables, cheese, and Italian herbs in Light yet rich with Mediterranean flavors. Simple, fresh, and flavorful.' },
          { name: 'Chicken Club Sandwich', price: '₹559', veg: false, best: false, desc: 'Multi-layer sandwich with grilled chicken, lettuce, mayo, and egg. Toasted to perfection and full of juicy goodness. Big on flavor and filling.' },
          { name: 'Chicken Classic Italian Sandwich', price: '₹509', veg: false, best: false, desc: 'Roasted chicken, Italian herbs, cheese, and fresh veggies. Aromatic and lightly spicy, served grilled. Savory and satisfying.' },
          { name: 'Aloo Tikka Burger', price: '₹479', veg: true, best: false, desc: 'Spicy aloo tikki patty with crunchy veggies and sauces in a soft bun. Desi-style burger with that perfect street food vibe. Comforting, crispy, and filling.' },
          { name: 'Falafel Burger', price: '₹479', veg: true, best: false, desc: 'Chickpea patty with crunchy slaw, and tahini in a toasted bun. Middle Eastern flavor meets burger goodness. Wholesome, earthy, and totally vegetarian.' },
          { name: 'Chicken Grill Burger', price: '₹525', veg: false, best: false, desc: 'Juicy grilled chicken patty with smoky sauce, lettuce, and cheese. Tucked in a soft bun for that perfect bite. A flavorful pick for burger lovers' }
        ]
      },
      {
        category: 'Desserts',
        items: [
          { name: 'Blueberry Cheesecake', price: '₹349', veg: true, best: false, desc: 'Rich cheesecake crowned with a layer of juicy blueberry topping. Sweet and slightly tart with a crumbly base. A refreshing treat for berry lovers.' },
          { name: 'Lotus Biscoff Cheese Cake', price: '₹399', veg: true, best: false, desc: 'Silky cheesecake infused with the unique flavor of Lotus Biscoff. Topped with a generous spread of caramelized biscuit crumble. Sweet, spiced, and absolutely indulgent.' },
          { name: 'Cheese Cake', price: '₹329', veg: true, best: false, desc: 'Classic New York-style cheesecake with a smooth, creamy texture. Delicately sweet with a buttery biscuit base. A timeless dessert that melts in every bite.' },
          { name: 'Strawberry Cheese Cake', price: '₹349', veg: true, best: false, desc: 'Creamy cheesecake topped with luscious strawberry compote. Sweet, tangy, and beautifully balanced in flavor. A fruity twist on a classic indulgence.' },
          { name: 'Walnut Brownie', price: '₹259', veg: true, best: false, desc: 'Chocolate brownie loaded with crunchy walnuts, beautifully textured. For brownie lovers who like a bite.' },
          { name: 'Brownie', price: '₹259', veg: true, best: false, desc: 'A rich, fudgy chocolate brownie with a crackly top and a moist, dense center. Perfectly baked for a deep cocoa flavor and melt-in-the-mouth texture.' }
        ]
      },
      {
        category: 'Healthy Wealthy',
        items: [
          { name: 'Scrumbled Egg ( Potato Wedges , Grilled Tomato)', price: '₹299', veg: false, best: false, desc: 'Light and fluffy scrambled eggs cooked to perfection. Paired with grilled tomato and crunchy potato wedges for a wholesome plate' },
          { name: 'Cheese Omelet ( Potato Wedges , Grilled Tomato )', price: '₹269', veg: false, best: false, desc: 'Soft, fluffy omelet filled with melted cheese. Accompanied by golden potato wedges and grilled tomato for a comforting breakfast.' },
          { name: 'Sunny Side Up ( Potato Wedges , Grilled Tomato )', price: '₹299', veg: false, best: false, desc: 'Perfectly cooked eggs with runny yolks and tender whites. Served with grilled tomato and crispy potato wedges to complement the simplicity.' },
          { name: 'Masala Omelet ( Potato Wedges , Grilled Tomato )', price: '₹229', veg: false, best: false, desc: 'Spiced Indian-style omelet loaded with finely chopped onions, tomatoes, and herbs. Served with crispy potato wedges and grilled tomato for a flavorful start' },
          { name: 'California Quinoa Salad', price: '₹369', veg: true, best: false, desc: 'A fresh and vibrant salad loaded with nutrient-rich quinoa, crunchy veggies, and a zesty dressing. A healthy and delicious way to fuel your body and keep your energy up all morning.' },
          { name: 'Millet Khichdi', price: '₹249', veg: true, best: false, desc: 'Comforting and nutritious dish made with wholesome millet and lentils, cooked to perfection with mild spices. Ideal for a light, healthy breakfast that warms you up from the inside out.' }
        ]
      },
      {
        category: 'Salads',
        items: [
          { name: 'Bbq Grilled Chicken Salad', price: '₹585', veg: false, best: false, desc: 'Smoky grilled chicken over mixed greens with BBQ glaze and fresh veggies. Bold flavors, clean eating. Ideal for a wholesome, filling bite.' },
          { name: 'Chicken Caesar Salad', price: '₹585', veg: false, best: false, desc: 'Grilled chicken strips on a bed of lettuce with parmesan, croutons, and classic Caesar dressing. Creamy, crunchy, and protein-packed. A café staple that never fails.' },
          { name: 'Bbq Grilled Cottage Cheese Salad', price: '₹499', veg: true, best: false, desc: 'Juicy grilled paneer cubes with mixed greens, cherry tomatoes, and smoky BBQ dressing. Warm and cool textures in one bowl. Perfect for a light yet satisfying meal.' },
          { name: 'Veg Caesar Salad', price: '₹499', veg: true, best: false, desc: 'Crisp lettuce tossed with parmesan, crunchy croutons, and creamy Caesar dressing. Light, fresh, and packed with flavor. A timeless salad with a vegetarian twist' }
        ]
      },
      {
        category: 'Smoothie Bowls',
        items: [
          { name: 'Avocado Smoothie Bowls', price: '₹449', veg: true, best: true, desc: 'A Avocado Is Blend With Curd & Almonds , Honey , Chia Seeds , Banana , and Topped With Almonds and Fresh Avocado Cuts' },
          { name: 'Magical Mango ( Seasonal )', price: '₹369', veg: true, best: false, desc: '' }
        ]
      }
    ];

    let activeMenuCategory = 'All';
    let vegOnlyFilter = false;
    let bestOnlyFilter = false;
    let menuSearchQuery = '';

    const menuTabsEl = document.getElementById('menu-category-tabs');
    const menuSectionsEl = document.getElementById('menu-sections-container');
    const menuSearchEl = document.getElementById('menu-search');
    const filterVegBtn = document.getElementById('filter-veg-btn');
    const filterBestBtn = document.getElementById('filter-best-btn');

    function renderMenuTabs() {
      if (!menuTabsEl) return;
      const categories = ['All', ...MENU_DATA.map(c => c.category)];
      menuTabsEl.innerHTML = categories.map(cat => {
        const isActive = activeMenuCategory === cat;
        return `
          <button type="button" data-cat="${cat}"
                  class="menu-tab-btn shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition ${
                    isActive
                      ? 'bg-espresso text-amber-200 shadow-sm'
                      : 'bg-sand/80 text-espresso hover:bg-oat'
                  }">
            ${cat}
          </button>
        `;
      }).join('');

      menuTabsEl.querySelectorAll('.menu-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          activeMenuCategory = btn.dataset.cat;
          renderMenu();
          if (activeMenuCategory !== 'All') {
            scrollToElement('menu-sections-container');
          }
        });
      });
    }

    function renderMenu() {
      renderMenuTabs();
      if (!menuSectionsEl) return;

      const query = menuSearchQuery.trim().toLowerCase();
      const sectionsToShow = activeMenuCategory === 'All'
        ? MENU_DATA
        : MENU_DATA.filter(sec => sec.category === activeMenuCategory);

      let html = '';

      sectionsToShow.forEach(sec => {
        const filteredItems = sec.items.filter(item => {
          if (vegOnlyFilter && !item.veg) return false;
          if (bestOnlyFilter && !item.best) return false;
          if (query) {
            const hay = `${item.name} ${item.desc} ${sec.category}`.toLowerCase();
            if (!hay.includes(query)) return false;
          }
          return true;
        });

        if (!filteredItems.length) return;

        html += `
          <div data-menu-section="${sec.category}" class="scroll-mt-36">
            <div class="flex items-baseline justify-between border-b border-oat pb-3 mb-6">
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-espresso">${sec.category}</h2>
              <span class="text-xs font-semibold text-stone">${filteredItems.length} items</span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6">
              ${filteredItems.map(item => `
                <div class="flex items-start justify-between gap-4 pb-5 border-b border-oat/60">
                  <div>
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="inline-block w-3 h-3 rounded-sm border ${item.veg ? 'border-sage' : 'border-terracotta'} flex items-center justify-center shrink-0">
                        <span class="w-1.5 h-1.5 rounded-full ${item.veg ? 'bg-sage' : 'bg-terracotta'}"></span>
                      </span>
                      <h3 class="font-display text-lg font-bold text-espresso">${item.name}</h3>
                      ${item.best ? '<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amberwarm/20 text-terracotta">Bestseller</span>' : ''}
                    </div>
                    <p class="text-xs sm:text-sm text-stone mt-1 leading-relaxed">${item.desc}</p>
                  </div>
                  <span class="font-display font-bold text-base sm:text-lg text-roast shrink-0">${item.price}</span>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      });

      menuSectionsEl.innerHTML = html || `
        <div class="text-center py-14 bg-sand/60 rounded-3xl border border-oat">
          <p class="font-display text-xl font-bold text-espresso">No dishes match your current filter</p>
          <p class="text-sm text-stone mt-1">Try clearing your search or toggling off the Veg Only / Bestsellers filter.</p>
        </div>
      `;
    }

    function openMenuCategory(categoryName) {
      if (!menuSectionsEl) {
        window.location.href = `menu.html?category=${encodeURIComponent(categoryName)}#menu-sections-container`;
        return;
      }
      activeMenuCategory = categoryName;
      navigateTo('menu', 'menu-sections-container');
    }
    window.openMenuCategory = openMenuCategory;

    if (menuSearchEl) {
      menuSearchEl.addEventListener('input', e => {
        menuSearchQuery = e.target.value;
        renderMenu();
      });
    }

    if (filterVegBtn) {
      filterVegBtn.addEventListener('click', () => {
        vegOnlyFilter = !vegOnlyFilter;
        filterVegBtn.classList.toggle('bg-sage', vegOnlyFilter);
        filterVegBtn.classList.toggle('text-white', vegOnlyFilter);
        filterVegBtn.classList.toggle('border-sage', vegOnlyFilter);
        renderMenu();
      });
    }

    if (filterBestBtn) {
      filterBestBtn.addEventListener('click', () => {
        bestOnlyFilter = !bestOnlyFilter;
        filterBestBtn.classList.toggle('bg-terracotta', bestOnlyFilter);
        filterBestBtn.classList.toggle('text-white', bestOnlyFilter);
        filterBestBtn.classList.toggle('border-terracotta', bestOnlyFilter);
        renderMenu();
      });
    }

    // Highlight active category tab while scrolling when viewing All categories
    window.addEventListener('scroll', () => {
      if (currentRoute !== 'menu' || activeMenuCategory !== 'All' || !menuTabsEl) return;
      const sections = document.querySelectorAll('[data-menu-section]');
      let currentSec = null;
      sections.forEach(sec => {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= 175) {
          currentSec = sec.dataset.menuSection;
        }
      });
      if (currentSec) {
        menuTabsEl.querySelectorAll('.menu-tab-btn').forEach(btn => {
          const isMatch = btn.dataset.cat === currentSec;
          btn.classList.toggle('bg-espresso', isMatch);
          btn.classList.toggle('text-amber-200', isMatch);
          btn.classList.toggle('shadow-sm', isMatch);
          btn.classList.toggle('bg-sand/80', !isMatch);
          btn.classList.toggle('text-espresso', !isMatch);
        });
      }
    }, { passive: true });

    /* --------------------------------------------------------------------------
       4. SEAMLESS INFINITE RIGHT-TO-LEFT GOOGLE REVIEWS CAROUSEL
       -------------------------------------------------------------------------- */
    const reviewsCarousel = document.getElementById('reviews-carousel');
    const revPrev = document.getElementById('rev-prev');
    const revNext = document.getElementById('rev-next');

    if (reviewsCarousel) {
      const originalCards = Array.from(reviewsCarousel.querySelectorAll('.review-card'));
      originalCards.forEach(card => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        reviewsCarousel.appendChild(clone);
      });

      const getStepWidth = () => {
        const firstCard = reviewsCarousel.querySelector('.review-card');
        if (!firstCard) return 340;
        const gap = parseFloat(getComputedStyle(reviewsCarousel).gap) || 20;
        return firstCard.getBoundingClientRect().width + gap;
      };

      const getHalfWidth = () => reviewsCarousel.scrollWidth / 2;

      const advanceReviewLeft = () => {
        const step = getStepWidth();
        const half = getHalfWidth();
        if (reviewsCarousel.scrollLeft + step >= half - 4) {
          reviewsCarousel.scrollLeft = 0;
        }
        reviewsCarousel.scrollBy({ left: step, behavior: 'smooth' });
      };

      const stepReviewRight = () => {
        const step = getStepWidth();
        const half = getHalfWidth();
        if (reviewsCarousel.scrollLeft - step < 0) {
          reviewsCarousel.scrollLeft = half;
        }
        reviewsCarousel.scrollBy({ left: -step, behavior: 'smooth' });
      };

      if (revNext) revNext.addEventListener('click', advanceReviewLeft);
      if (revPrev) revPrev.addEventListener('click', stepReviewRight);

      let isPaused = false;
      reviewsCarousel.addEventListener('mouseenter', () => { isPaused = true; });
      reviewsCarousel.addEventListener('mouseleave', () => { isPaused = false; });
      reviewsCarousel.addEventListener('touchstart', () => { isPaused = true; }, { passive: true });
      reviewsCarousel.addEventListener('touchend', () => { isPaused = false; }, { passive: true });

      setInterval(() => {
        if (!isPaused && currentRoute === 'home') {
          advanceReviewLeft();
        }
      }, 3600);
    }

    /* --------------------------------------------------------------------------
       5. CONTACT FORM VALIDATION & WHATSAPP SUBMISSION
       -------------------------------------------------------------------------- */
    const contactForm = document.getElementById('contact-form');
    const formFeedback = document.getElementById('form-feedback');
    const sendWhatsappBtn = document.getElementById('send-whatsapp-form-btn');

    function showFormFeedback(message, isSuccess) {
      if (!formFeedback) return;
      formFeedback.textContent = message;
      formFeedback.className = `p-4 rounded-xl text-sm font-medium block ${
        isSuccess
          ? 'bg-sage/15 text-sage border border-sage/30'
          : 'bg-terracotta/15 text-terracotta border border-terracotta/30'
      }`;
    }

    function collectFormData() {
      const firstName = document.getElementById('first-name')?.value.trim() || '';
      const lastName = document.getElementById('last-name')?.value.trim() || '';
      const email = document.getElementById('email-addr')?.value.trim() || '';
      const phone = document.getElementById('phone-num')?.value.trim() || '';
      const message = document.getElementById('message-box')?.value.trim() || '';
      return { firstName, lastName, email, phone, message };
    }

    if (contactForm) {
      contactForm.addEventListener('submit', e => {
        e.preventDefault();
        const data = collectFormData();
        if (!data.firstName || !data.lastName || !data.email || !data.phone || !data.message) {
          showFormFeedback('Please fill out all required fields before sending your message.', false);
          return;
        }
        showFormFeedback(
          `Thank you, ${data.firstName}! Your note has been recorded for our Punjagutta team. You can also reach us directly on WhatsApp at +91 7386122100.`,
          true
        );
        contactForm.reset();
      });
    }

    if (sendWhatsappBtn) {
      sendWhatsappBtn.addEventListener('click', () => {
        const data = collectFormData();
        const text = encodeURIComponent(
          `Hi Columbus Coffee, my name is ${data.firstName || 'Guest'} ${data.lastName || ''}. Phone: ${data.phone || 'N/A'}, Email: ${data.email || 'N/A'}. Message: ${data.message || 'I would like to connect with the cafe.'}`
        );
        window.open(`https://wa.me/917386122100?text=${text}`, '_blank', 'noopener,noreferrer');
      });
    }

    /* --------------------------------------------------------------------------
       6. VIBE ROOM INTERACTIVE SCENE SWITCHER, LIGHTING MOOD & USE-CASE TABS
       -------------------------------------------------------------------------- */
    const LIGHTING_MOODS = {
      golden: {
        wall1: '#3C2317',
        wall2: '#23140D',
        win1: '#FFF5CC',
        win2: '#F6C36B',
        win3: '#D97724'
      },
      focus: {
        wall1: '#4A3525',
        wall2: '#2E2016',
        win1: '#FFFFFF',
        win2: '#FDE68A',
        win3: '#F59E0B'
      },
      celebration: {
        wall1: '#2B1519',
        wall2: '#170B0E',
        win1: '#FDE68A',
        win2: '#F97316',
        win3: '#9A3412'
      }
    };

    const lightingBtns = document.querySelectorAll('.lighting-btn');
    lightingBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mood = LIGHTING_MOODS[btn.dataset.lighting];
        if (!mood) return;

        lightingBtns.forEach(b => {
          b.classList.remove('bg-amberwarm', 'text-espresso', 'font-bold', 'shadow');
          b.classList.add('bg-white/10', 'text-cream', 'font-semibold');
        });
        btn.classList.remove('bg-white/10', 'text-cream', 'font-semibold');
        btn.classList.add('bg-amberwarm', 'text-espresso', 'font-bold', 'shadow');

        const w1 = document.getElementById('wallStop1');
        const w2 = document.getElementById('wallStop2');
        const win1 = document.getElementById('winStop1');
        const win2 = document.getElementById('winStop2');
        const win3 = document.getElementById('winStop3');
        if (w1) w1.setAttribute('stop-color', mood.wall1);
        if (w2) w2.setAttribute('stop-color', mood.wall2);
        if (win1) win1.setAttribute('stop-color', mood.win1);
        if (win2) win2.setAttribute('stop-color', mood.win2);
        if (win3) win3.setAttribute('stop-color', mood.win3);
      });
    });

    const VIBE_MODES = {
      corporate: {
        badge: 'Recommended: The Vibe Room • Up to 35 Guests',
        title: 'Professional Meetings, Corporate Discussions & Team Offsites',
        desc: 'Host up to 35 colleagues in complete privacy and comfort with dedicated table service, delicious food, and refreshing beverages from our all-day kitchen.',
        target: 'vibe-room-section'
      },
      celebration: {
        badge: 'Recommended: The Vibe Room • Up to 35 Guests',
        title: 'Birthday Parties, Kitty Parties, Anniversaries & Family Gatherings',
        desc: 'Make every milestone special in our exclusive private cabin with warm ambient lighting, versatile group seating, and multi-cuisine platters.',
        target: 'vibe-room-section'
      },
      casual: {
        badge: 'Recommended: The Cozy Hub • 8–10 Guests • Free of Cost',
        title: 'Casual Meetups, Catching Up With Friends & Creative Sessions',
        desc: 'Settle into The Cozy Hub for 8–10 guests at zero room cost—ideal for relaxed conversations, creative jams, or unwinding with coffee and bites (advance reservation advised).',
        target: 'cozy-hub-section'
      },
      lounge: {
        badge: 'Recommended: Expansive Main Dining Lounge',
        title: 'Everyday Coffee Dates, Family Dinners & Weekend Live Music',
        desc: 'Enjoy plush seating under warm pendant lights in our spacious main dining floor, open daily from 9:00 AM until midnight.',
        target: 'main-lounge-section'
      }
    };

    const vibeModeBtns = document.querySelectorAll('.vibe-mode-btn');
    const vibeModeBadge = document.getElementById('vibe-mode-badge');
    const vibeModeTitle = document.getElementById('vibe-mode-title');
    const vibeModeDesc = document.getElementById('vibe-mode-desc');
    const vibeModeJump = document.getElementById('vibe-mode-jump');

    vibeModeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = VIBE_MODES[btn.dataset.mode];
        if (!mode) return;

        vibeModeBtns.forEach(b => {
          b.classList.remove('bg-espresso', 'text-amber-200', 'shadow-sm');
          b.classList.add('bg-white', 'text-espresso', 'border', 'border-oat');
        });
        btn.classList.remove('bg-white', 'text-espresso', 'border', 'border-oat');
        btn.classList.add('bg-espresso', 'text-amber-200', 'shadow-sm');

        vibeModeBadge.textContent = mode.badge;
        vibeModeTitle.textContent = mode.title;
        vibeModeDesc.textContent = mode.desc;
        vibeModeJump.setAttribute('onclick', `scrollToElement('${mode.target}')`);
      });
    });

    const VIBE_USECASES = {
      sprints: {
        title: 'Professional Meetings, Corporate Discussions & Offsites',
        desc: 'Host client presentations, team discussions, and strategy sessions for up to 35 guests in a calm, distraction-free private cabin with attentive coffee and dining service.',
        perks: ['Up to 35 Guests', 'Complete Cabin Privacy', 'Full Multi-Cuisine Service']
      },
      birthdays: {
        title: 'Birthdays, Kitty Parties & Anniversary Celebrations',
        desc: 'Celebrate special milestones with up to 35 friends and family in an intimate, exclusive private cabin without fighting noisy restaurant crowds.',
        perks: ['Private Group Seating', 'Global Multi-Cuisine Platters', 'Warm Fairy-Lit Ambience']
      },
      workshops: {
        title: 'Intimate Events, Workshops & Family Get-Togethers',
        desc: 'A versatile, welcoming sanctuary for community workshops, private screenings, reunions, and memorable gatherings open till midnight.',
        perks: ['Exclusive Atmosphere', 'Fits Up to 35 Guests', 'Open 9 AM – Midnight']
      }
    };

    const vibeTabBtns = document.querySelectorAll('.vibe-tab-btn');
    const vibeTabTitle = document.getElementById('vibe-tab-title');
    const vibeTabDesc = document.getElementById('vibe-tab-desc');
    const vibeTabPerks = document.getElementById('vibe-tab-perks');

    vibeTabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const data = VIBE_USECASES[btn.dataset.tab];
        if (!data) return;

        vibeTabBtns.forEach(b => {
          b.classList.remove('bg-espresso', 'text-amber-200', 'shadow-sm');
          b.classList.add('bg-white', 'text-espresso', 'border', 'border-oat');
        });
        btn.classList.remove('bg-white', 'text-espresso', 'border', 'border-oat');
        btn.classList.add('bg-espresso', 'text-amber-200', 'shadow-sm');

        vibeTabTitle.textContent = data.title;
        vibeTabDesc.textContent = data.desc;
        vibeTabPerks.innerHTML = data.perks
          .map(p => `<span class="px-3 py-1 rounded-full bg-sand text-xs font-semibold text-espresso">${p}</span>`)
          .join('');
      });
    });

    /* --------------------------------------------------------------------------
       8. INTERSECTION OBSERVER FOR SMOOTH SCROLL-REVEAL ANIMATIONS
       -------------------------------------------------------------------------- */
    function observeReveals() {
      const revealEls = document.querySelectorAll('.page-view.active-page .reveal');
      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      revealEls.forEach(el => observer.observe(el));
    }

    // Initialize initial route from URL hash or default to 'home'
    window.addEventListener('DOMContentLoaded', () => {
      const initialHash = window.location.hash.replace('#', '');
      const category = new URLSearchParams(window.location.search).get('category');
      if (category && menuSectionsEl) activeMenuCategory = category;
      navigateTo(currentRoute, document.getElementById(initialHash) ? initialHash : null);
    });

    /* --------------------------------------------------------------------------
       ABOUT US GALLERY: STAGGERED ENTRANCE + LIGHTBOX
       -------------------------------------------------------------------------- */
    (() => {
      const tiles = Array.from(document.querySelectorAll('.mosaic-item'));
      const box = document.getElementById('gallery-lightbox');
      if (!tiles.length || !box) return;
      const view = box.querySelector('img');
      let current = 0;

      const observer = new IntersectionObserver(entries => {
        entries.filter(e => e.isIntersecting).forEach((e, i) => {
          e.target.style.transitionDelay = `${i * 90}ms`;
          e.target.classList.add('is-visible');
          setTimeout(() => { e.target.style.transitionDelay = ''; }, 800 + i * 90);
          observer.unobserve(e.target);
        });
      }, { threshold: 0.15 });
      tiles.forEach(t => observer.observe(t));

      const show = i => {
        current = (i + tiles.length) % tiles.length;
        const img = tiles[current].querySelector('img');
        view.src = img.src;
        view.alt = img.alt;
        box.classList.add('is-open');
      };
      const close = () => box.classList.remove('is-open');

      tiles.forEach((t, i) => t.addEventListener('click', () => show(i)));
      box.querySelector('.lb-close').addEventListener('click', close);
      box.querySelector('.lb-prev').addEventListener('click', () => show(current - 1));
      box.querySelector('.lb-next').addEventListener('click', () => show(current + 1));
      box.addEventListener('click', e => { if (e.target === box) close(); });
      window.addEventListener('hashchange', close);
      document.addEventListener('keydown', e => {
        if (!box.classList.contains('is-open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(current - 1);
        if (e.key === 'ArrowRight') show(current + 1);
      });
    })();
