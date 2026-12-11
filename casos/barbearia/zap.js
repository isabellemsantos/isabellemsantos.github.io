/* WhatsApp da barbearia: só números com DDI e DDD, ex.: "5519987654321".
   Vazio = abre o WhatsApp pra escolher o contato (usado no exemplo). */
var ZAP_BARBEARIA = "";
document.querySelectorAll("[data-zap]").forEach(function (a) {
  a.href = "https://wa.me/" + ZAP_BARBEARIA.replace(/\D/g, "") + "?text=" + encodeURIComponent(a.getAttribute("data-zap"));
  a.target = "_blank"; a.rel = "noopener";
});
