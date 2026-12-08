

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");



function toggleMenu() {
    navLinks.classList.toggle("show");
}


menuBtn.addEventListener("click", toggleMenu);


const navItems = navLinks.querySelectorAll("a");

navItems.forEach(function(item) {

    item.addEventListener("click", function() {
        navLinks.classList.remove("show");
    });

});
