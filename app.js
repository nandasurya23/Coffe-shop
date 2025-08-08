// Menu contoh
const menu = [
    { id: 1, name: "Spaghetti Carbonara", price: 45000 },
    { id: 2, name: "Croissant Butter", price: 20000 },
    { id: 3, name: "Cappuccino", price: 30000 },
    { id: 4, name: "Iced Latte", price: 28000 }
];

// Format currency
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
};

// Jika halaman pelanggan (index.html)
if (document.getElementById("menuList")) {
    const menuList = document.getElementById("menuList");
    const paymentModal = document.getElementById("paymentModal");
    const paymentAmount = document.getElementById("paymentAmount");

    // Render menu
    menu.forEach(item => {
        const div = document.createElement("div");
        div.className = "border rounded p-2 cursor-pointer hover:bg-gray-100 transition";
        div.innerHTML = `
            <strong>${item.name}</strong><br>
            <span class="text-sm text-gray-600">${formatCurrency(item.price)}</span>
        `;
        div.onclick = () => {
            div.classList.toggle("bg-blue-100");
            div.classList.toggle("border-blue-300");
        };
        menuList.appendChild(div);
    });

    // Fungsi untuk menghitung total
    const calculateTotal = () => {
        return Array.from(menuList.children)
            .filter(div => div.classList.contains("bg-blue-100"))
            .reduce((total, div) => {
                const priceText = div.querySelector("span").textContent;
                const price = parseInt(priceText.replace(/\D/g, ''));
                return total + price;
            }, 0);
    };

    // Handle tombol bayar
    document.getElementById("payBtn").onclick = () => {
        const orderType = document.getElementById("orderType").value;
        if (!orderType) return alert("Pilih tipe order dulu!");

        const selectedItems = Array.from(menuList.children)
            .filter(div => div.classList.contains("bg-blue-100"))
            .map(div => {
                const name = div.querySelector("strong").textContent;
                return menu.find(item => item.name === name);
            });

        if (selectedItems.length === 0) return alert("Pilih minimal 1 menu!");

        const paymentMethod = document.querySelector("input[name='payment']:checked").value;
        const total = calculateTotal();

        if (paymentMethod === "online") {
            // Tampilkan modal pembayaran online
            paymentAmount.textContent = formatCurrency(total);
            paymentModal.classList.remove("hidden");
        } else {
            // Langsung simpan untuk pembayaran di kasir
            createOrder(orderType, selectedItems, "Belum Dibayar");
            alert("Pesanan berhasil dibuat! Silakan bayar di kasir.");
        }
    };

    // Handle modal pembayaran online
    document.getElementById("cancelPayment").onclick = () => {
        paymentModal.classList.add("hidden");
    };

    document.getElementById("confirmPayment").onclick = () => {
        const orderType = document.getElementById("orderType").value;
        const selectedItems = Array.from(menuList.children)
            .filter(div => div.classList.contains("bg-blue-100"))
            .map(div => {
                const name = div.querySelector("strong").textContent;
                return menu.find(item => item.name === name);
            });

        createOrder(orderType, selectedItems, "Dibayar Online");
        paymentModal.classList.add("hidden");
        alert("Pembayaran online berhasil! Pesanan Anda sedang diproses.");

        // Reset form
        document.getElementById("orderType").value = "";
        menuList.querySelectorAll(".bg-blue-100").forEach(el => {
            el.classList.remove("bg-blue-100", "border-blue-300");
        });
    };

    // Fungsi untuk membuat order
    const createOrder = (orderType, items, status) => {
        const order = {
            id: Date.now(),
            type: orderType,
            items: items.map(item => ({ name: item.name, price: item.price })),
            status: status,
            timestamp: new Date().toLocaleString(),
            paymentMethod: status === "Dibayar Online" ? "Online" : "Cash"
        };

        let orders = JSON.parse(localStorage.getItem("orders") || "[]");
        orders.push(order);
        localStorage.setItem("orders", JSON.stringify(orders));
    };
}

// (Kode untuk kasir.html dan dapur.html tetap sama seperti sebelumnya)

// Cashier Page (kasir.html)
if (document.getElementById("orderList")) {
    const renderOrders = () => {
        const orders = JSON.parse(localStorage.getItem("orders") || "[]");
        const container = document.getElementById("orderList");
        container.innerHTML = '';

        orders.forEach(order => {
            const total = order.items.reduce((sum, item) => sum + item.price, 0);

            const div = document.createElement("div");
            div.className = `border rounded-xl p-4 mb-4 ${order.status === "Dibayar" ? "border-green-200 bg-green-50" : "border-gray-200 bg-white"}`;
            div.innerHTML = `
                <div class="flex justify-between items-start mb-2">
                    <div>
                        <span class="inline-block px-3 py-1 rounded-full text-xs font-medium 
                            ${order.type === "Dine In" ? "bg-primary-100 text-primary-800" : "bg-secondary-100 text-secondary-800"}">
                            ${order.type}
                        </span>
                        <span class="ml-2 text-xs text-gray-500">${order.timestamp}</span>
                    </div>
                    <span class="text-sm font-semibold">Order #${order.id}</span>
                </div>
                
                <div class="my-3">
                    ${order.items.map(item => `
                        <div class="flex justify-between py-1 border-b border-gray-100">
                            <span>${item.name}</span>
                            <span>${formatCurrency(item.price)}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="flex justify-between items-center mt-3">
                    <span class="font-semibold">Total: ${formatCurrency(total)}</span>
                    <button class="px-4 py-2 rounded-lg font-medium 
                        ${order.status === "Dibayar" ?
                    "bg-green-500 text-white hover:bg-green-600" :
                    "bg-primary-500 text-white hover:bg-primary-600"}">
                        ${order.status === "Dibayar" ? "Sudah Dibayar" : "Verifikasi Pembayaran"}
                    </button>
                </div>
            `;

            const button = div.querySelector("button");
            if (order.status !== "Dibayar") {
                button.onclick = () => {
                    order.status = "Dibayar";
                    order.paidAt = new Date().toLocaleString();
                    localStorage.setItem("orders", JSON.stringify(orders));
                    renderOrders();
                    updateOrderCount();
                };
            }

            container.appendChild(div);
        });
    };

    renderOrders();
    updateOrderCount();
}

// Kitchen Page (dapur.html)
if (document.getElementById("readyOrders")) {
    const renderKitchenOrders = () => {
        const orders = JSON.parse(localStorage.getItem("orders") || "[]");
        const paidOrders = orders.filter(o => o.status === "Dibayar");
        const container = document.getElementById("readyOrders");
        container.innerHTML = '';

        paidOrders.forEach(order => {
            const total = order.items.reduce((sum, item) => sum + item.price, 0);

            const div = document.createElement("div");
            div.className = "bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden";
            div.innerHTML = `
                <div class="p-4 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-secondary-50">
                    <div class="flex justify-between items-center">
                        <span class="font-bold text-gray-800">Order #${order.id}</span>
                        <span class="px-3 py-1 rounded-full text-xs font-medium 
                            ${order.type === "Dine In" ? "bg-primary-100 text-primary-800" : "bg-secondary-100 text-secondary-800"}">
                            ${order.type}
                        </span>
                    </div>
                    <div class="text-xs text-gray-500 mt-1">${order.timestamp}</div>
                </div>
                
                <div class="p-4">
                    <div class="space-y-2 mb-4">
                        ${order.items.map(item => `
                            <div class="flex justify-between items-center">
                                <span>${item.name}</span>
                                <span class="text-sm text-gray-600">${formatCurrency(item.price)}</span>
                            </div>
                        `).join('')}
                    </div>
                    
                    <div class="flex justify-between items-center pt-3 border-t border-gray-100">
                        <span class="font-semibold">Total</span>
                        <span class="font-bold text-primary-600">${formatCurrency(total)}</span>
                    </div>
                </div>
                
                <div class="px-4 py-3 bg-gray-50 flex justify-end">
                    <button class="px-4 py-2 bg-secondary-500 text-white rounded-lg hover:bg-secondary-600 transition">
                        Tandai Selesai
                    </button>
                </div>
            `;

            div.querySelector("button").onclick = () => {
                order.status = "Selesai";
                localStorage.setItem("orders", JSON.stringify(orders));
                renderKitchenOrders();
                updateOrderCount();
            };

            container.appendChild(div);
        });
    };

    renderKitchenOrders();
    updateOrderCount();
}