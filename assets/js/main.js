/* Iphilo Fragrance Main JavaScript */

$(document).ready(function() {
    // Smooth Scroll
    $('a[href^="#"]').on('click', function(event) {
        var target = $(this.getAttribute('href'));
        if (target.length) {
            event.preventDefault();
            $('html, body').stop().animate({
                scrollTop: target.offset().top - 80
            }, 1000);
        }
    });

    // Navbar Shadow on Scroll
    $(window).scroll(function() {
        if ($(window).scrollTop() > 50) {
            $('.navbar').addClass('shadow-sm bg-white');
        } else {
            $('.navbar').removeClass('shadow-sm');
        }
    });

    // Newsletter Form Submission (Mock API call)
    $('.newsletter-form form').on('submit', function(e) {
        e.preventDefault();
        var email = $(this).find('input[type="email"]').val();
        
        // Simple validation
        if (email) {
            $(this).find('button').html('<i class="fas fa-spinner fa-spin"></i>');
            setTimeout(function() {
                $('.newsletter-form').html('<div class="alert alert-success py-2 px-3 small rounded-0">Thank you for subscribing!</div>');
            }, 1500);
        }
    });

    // Cart Interactions (AJAX)
    $('.add-to-cart').on('click', function(e) {
        e.preventDefault();
        var productId = $(this).data('product-id');
        var quantity = $('#quantity').val() || 1;
        var originalText = $(this).html();
        var btn = $(this);
        
        btn.html('<i class="fas fa-spinner fa-spin"></i> Adding...');
        btn.prop('disabled', true);
        
        $.ajax({
            url: 'api/cart.php',
            type: 'POST',
            data: {
                action: 'add',
                id: productId,
                quantity: quantity
            },
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    btn.html('<i class="fas fa-check"></i> Added');
                    btn.removeClass('btn-primary').addClass('btn-success');
                    $('.cart-count').text(response.cart_count);
                    
                    // Show small notification if possible
                    if (typeof toastr !== 'undefined') {
                        toastr.success(response.message);
                    } else {
                        // Simple alert fallback if toastr isn't available
                        console.log(response.message);
                    }
                } else {
                    btn.html(originalText);
                    alert(response.message || 'Failed to add to cart.');
                }
            },
            error: function() {
                btn.html(originalText);
                alert('Connection error. Please try again.');
            },
            complete: function() {
                setTimeout(() => {
                    btn.html(originalText);
                    btn.removeClass('btn-success').addClass('btn-primary');
                    btn.prop('disabled', false);
                }, 2000);
            }
        });
    });

    // Search Functionality (AJAX)
    var searchTimer;
    $('#searchInput').on('input', function() {
        var query = $(this).val();
        clearTimeout(searchTimer);
        
        if (query.length < 2) {
            $('#searchResults').html('');
            return;
        }
        
        searchTimer = setTimeout(function() {
            $.ajax({
                url: 'api/search.php',
                type: 'GET',
                data: { q: query },
                dataType: 'json',
                success: function(results) {
                    var html = '';
                    if (results.length > 0) {
                        results.forEach(function(product) {
                            var priceHtml = product.sale_price 
                                ? `<span class="text-danger">R ${product.sale_price.toFixed(2)}</span> <small class="text-muted text-decoration-line-through">R ${product.price.toFixed(2)}</small>` 
                                : `R ${product.price.toFixed(2)}`;
                                
                            html += `
                                <div class="search-result-item d-flex align-items-center p-3 border-bottom" onclick="window.location.href='${product.url}'" style="cursor: pointer;">
                                    <img src="${product.image}" alt="${product.name}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 15px;">
                                    <div>
                                        <h6 class="mb-0">${product.name}</h6>
                                        <small class="text-muted">${product.category} • ${priceHtml}</small>
                                    </div>
                                </div>
                            `;
                        });
                    } else {
                        html = '<div class="p-4 text-center text-muted">No products found.</div>';
                    }
                    $('#searchResults').html(html);
                }
            });
        }, 300);
    });

    // Initial Cart Count Fetch
    function updateCartCount() {
        $.ajax({
            url: 'api/cart.php',
            type: 'GET',
            data: { action: 'get_count' },
            dataType: 'json',
            success: function(response) {
                if (response.success) {
                    $('.cart-count').text(response.count);
                }
            }
        });
    }
    updateCartCount();

    // Image Hover Effects for Product Cards
    $('.product-card').hover(
        function() { $(this).find('.btn-outline-primary').addClass('visible'); },
        function() { $(this).find('.btn-outline-primary').removeClass('visible'); }
    );
});
