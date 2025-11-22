async function main(){
    try {
        const res = await fetch("1.txt"); // use relative path; ensure server serves this file
        if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);
        const data = await res.json();
        let songs = Array.isArray(data) ? data : (data?.results ?? []);
        // normalize: ensure every item has a trackId (fallback to collectionId)
        songs = songs.map(item => {
            if (!item) return item;
            if (!item.trackId && item.collectionId) item.trackId = item.collectionId;
            return item;
        });
        const res2  = await fetch("1.2.txt");
        if(!res2.ok) throw new Error(`Fetch failed: ${res2.status}`);
        const data2 = await res2.json();
        let songs2 = Array.isArray(data2) ? data2 : (data2?.results ?? []);
        songs2 = songs2.map(item => {
            if (!item) return item;
            if (!item.trackId && item.collectionId) item.trackId = item.collectionId;
            return item;
        });

        const res3  = await fetch("1.3.txt");
        if(!res3.ok) throw new Error(`Fetch failed: ${res3.status}`);
        const data3 = await res3.json();
        let songs3 = Array.isArray(data3) ? data3 : (data3?.results ?? []);
        songs3 = songs3.map(item => {
            if (!item) return item;
            if (!item.trackId && item.collectionId) item.trackId = item.collectionId;
            return item;
        });

        const res4  = await fetch("1.5.txt");
        if(!res4.ok) throw new Error(`Fetch failed: ${res4.status}`);
        const data4 = await res4.json();
        let songs4 = Array.isArray(data4) ? data4 : (data4?.results ?? []);
        songs4 = songs4.map(item => {
            if (!item) return item;
            if (!item.trackId && item.collectionId) item.trackId = item.collectionId;
            return item;
        });
        
         const maincontent = document.querySelector(".main-content");
         const maincontent2 = document.querySelector(".main-content2");
         const maincontent3 = document.querySelector(".main-content3");
         const maincontent4 = document.querySelector(".main-content4");
         if (!maincontent) {
             console.error("main-content not found in DOM");
             return;
         }
         if (!maincontent2) {
             console.error("main-content2 not found in DOM");
             return;
         }
         if (!maincontent3) {
             console.error("main-content3 not found in DOM");
             return;
         }
         if (!maincontent4) {
             console.error("main-content4 not found in DOM");
             return;
         }

        // keep track of currently playing audio so we can stop it when a new one starts
        let currentAudio = null;
        // track the current track id and the icon element inside its .box
        let currentTrackId = null;
        let currentBoxIcon = null;
        let currentRow = null;
        let currentIndex = null;
        let currentLibbox = null;

        function convertSeconds(seconds) {
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            return `${minutes}m:${remainingSeconds}s`;
        }
        // function for each songs row
        function renderSongs(songs, container) {
            songs.forEach((item, idx) => {
                const div = document.createElement("div");
                div.className = "box";
                div.dataset.trackid = item.trackId || item.collectionId;
                // use the stable index from the loop (avoid indexOf issues)
                div.dataset.index = String(idx);
                // attach the full song object to the element so prev/next can access it later
                div.songData = item;
                div.style.cursor = "pointer";

                const name = item.collectionName || item.trackName || '';
                const displayName = name.length > 15 ? name.substring(0, 15) + '...' : name;
                const artistname = item.artistName || '';
                const displayartistname = artistname.length > 20 ? artistname.substring(0, 20) + '...' : artistname;

                div.innerHTML = `
                    <button title="Play" id="boxplaybtn${item.trackId || item.collectionId}" class="circle-btn2" type="button">
                        <img class="icon2" src="icon/play-button-arrowhead2.png" alt="">
                    </button>
                    <div class="image">
                        <img src="${item.artworkUrl100}" alt="">
                    </div>
                    <div class="img-info">
                        <span title="${name}">${displayName}</span>
                        <p><a href="" title="${artistname}">${displayartistname}</a></p>
                    </div>
                `;
                container.appendChild(div);

                if (item.previewUrl) {
                    const playbutton = div.querySelector(".circle-btn2");
                    playbutton.addEventListener("click", (e) => {
                        e.stopPropagation();

                        const localIcon = div.querySelector('.icon2');
                        const footerIcons = document.querySelectorAll('#icon');

                        const isSameSrc = currentAudio && currentAudio.src.includes(item.previewUrl);
                        const isPlaying = isSameSrc && !currentAudio.paused;

                        const setIcons = (src) => {
                            if (localIcon) localIcon.src = src;
                            footerIcons.forEach(icon => icon.src = src);
                        };

                        // set currentRow/currentIndex so prev/next know which list and position we're in
                        currentRow = container;
                        currentIndex = String(idx);

                        if (isPlaying) {
                            currentAudio.pause();
                            setIcons('icon/play-button-arrowhead2.png');
                        } else if (isSameSrc && currentAudio.paused) {
                            currentAudio.play().catch(err => console.error("Failed to play preview:", err));
                            setIcons('icon/pause2.png');
                        } else {
                            if (currentAudio && !isSameSrc) {
                                currentAudio.pause();
                                currentAudio.currentTime = 0;
                            }
                            playSong(item);
                            setIcons('icon/pause2.png');
                        }

                        document.querySelectorAll(".box").forEach(b => b.style.backgroundColor = "transparent");
                        div.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                    });
                }
            });
        }
        renderSongs(songs, maincontent);
        renderSongs(songs2, maincontent2);
        renderSongs(songs3, maincontent3);
        renderSongs(songs4, maincontent4);


        // --- Library helpers (moved to main scope so they work on initial render) ---
        function getlibrary() {
            const stored = localStorage.getItem("librarySongs") ? JSON.parse(localStorage.getItem("librarySongs")) : [];
            // normalize persisted library items too
            return stored.map(item => {
                if (!item) return item;
                if (!item.trackId && item.collectionId) item.trackId = item.collectionId;
                return item;
            });
        }
        function savelibrary(item) {
            localStorage.setItem("librarySongs", JSON.stringify(item));
        }
        function isInlibrary(trackId) {
            const librarySongs = getlibrary();
            return librarySongs.some(song => song.trackId === trackId);
        }
        function addsong(item) {
            const librarySongs = getlibrary();
            if (!isInlibrary(item.trackId)) {
                librarySongs.push(item);
                savelibrary(librarySongs);
            }
        }
        function removesong(trackId) {
            const library = getlibrary().filter(s => s.trackId !== trackId);
            savelibrary(library);
            updateUI(trackId);
        }
        function togglesong(item) {
            if (isInlibrary(item.trackId)) {
                removesong(item.trackId);
            } else {
                addsong(item);
            }
            updateUI(item.trackId);
        }
        function updateUI(trackId) {
            const addtolibrarybtn = document.querySelectorAll(".add-to-library");
            if (addtolibrarybtn) {
                addtolibrarybtn.forEach(btn => {
                    try {
                        btn.src = isInlibrary(trackId) ? 'icon/minus.png' : 'icon/plus.png';
                    } catch (e) {}
                });
            }
        }
        function updateLibraryUI() {
            // get all possible containers (desktop + mobile copies)
            const libraryContainers = Array.from(document.querySelectorAll(".container2"));
            const leftcontainer = document.querySelector(".left-container");      // desktop empty
            const leftcontainer2 = document.querySelector(".left-container2");    // desktop songs
            const leftcontainer3 = document.querySelector(".left-container3");    // mobile empty
            const leftcontainer4 = document.querySelector(".left-container4");    // mobile songs
            const rightsection = document.querySelector(".right-section");

            if (!libraryContainers.length) return;
            // Clear each container
            libraryContainers.forEach(c => c.innerHTML = "");

            const librarySongs = getlibrary();

            // ✅ Desktop & tablet view (>600px)
            if (window.innerWidth > 600) {
                if (!librarySongs || !librarySongs.length) {
                    if (leftcontainer) leftcontainer.style.display = "flex";
                    if (leftcontainer2) leftcontainer2.style.display = "none";
                } else {
                    if (leftcontainer) leftcontainer.style.display = "none";
                    if (leftcontainer2) leftcontainer2.style.display = "flex";
                }

                // Hide mobile containers
                if (leftcontainer3) leftcontainer3.style.display = "none";
                if (leftcontainer4) leftcontainer4.style.display = "none";

                if (rightsection) rightsection.style.display = "block";
                if (rightsection) rightsection.style.width = ""; // normal layout
            }

            //  Mobile view (<=600px)
            else {
                // right section should always start full width
                if (rightsection) {
                    rightsection.style.display = "block";
                    rightsection.style.width = "100vw";
                }

                // Respect current library open state on mobile.
                // If library is open, show leftcontainer3/4 appropriately (so removing a song doesn't close the panel).
                const libraryOpen = (typeof isLibraryOpen !== 'undefined') ? Boolean(isLibraryOpen) : false;
                const hasSongs = Array.isArray(librarySongs) && librarySongs.length > 0;

                if (libraryOpen) {
                    // When library is open on mobile, show the correct panel
                    if (hasSongs) {
                        if (leftcontainer4) {
                            leftcontainer4.style.display = "flex";
                            leftcontainer4.style.width = "100vw";
                        }
                        if (leftcontainer3) leftcontainer3.style.display = "none";
                    } else {
                        if (leftcontainer3) {
                            leftcontainer3.style.display = "flex";
                            leftcontainer3.style.width = "100vw";
                        }
                        if (leftcontainer4) leftcontainer4.style.display = "none";
                    }
                    // hide main right section while library is open
                    if (rightsection) rightsection.style.display = "none";
                } else {
                    // Library closed on mobile: keep library panels hidden
                    if (leftcontainer3) leftcontainer3.style.display = "none";
                    if (leftcontainer4) leftcontainer4.style.display = "none";

                    // right section remains visible
                    if (rightsection) {
                        rightsection.style.display = "block";
                        rightsection.style.width = "100vw";
                    }
                }
            }
            librarySongs.forEach(item => {
                const name = item.collectionName || item.trackName || '';
                const displayName = name.length > 25 ? name.substring(0, 25) + '...' : name;
                const artistname = item.artistName || '';
                const displayartistname = artistname.length > 25 ? artistname.substring(0, 25) + '...' : artistname;

                // Build inner HTML once and then create nodes per container so we can attach handlers per node
                const innerHTML = `
                    <img src="${item.artworkUrl100 || ''}" alt="">
                    <img class="remove-btn" title="remove from library" src="icon/minus.png" alt="">
                    <img title="Play" class="lib-playbtn" src="icon/play-button-arrowhead.png" alt="">
                    <div class="song-info">
                        <h3 title="${String(name).replace(/"/g, '&quot;')}">${displayName}</h3>
                        <p><span title="${String(artistname).replace(/"/g, '&quot;')}">${displayartistname}</span></p>
                    </div>
                `;

                // Append a fresh node to each container and attach handlers individually
                libraryContainers.forEach(container => {
                    const div = document.createElement("div");
                    div.className = "songs-box";
                    div.dataset.trackid = item.trackId;
                    div.innerHTML = innerHTML;
                    container.appendChild(div);

                    // remove
                    const removeBtn = div.querySelector('.remove-btn');
                    if (removeBtn) {
                        removeBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            removesong(item.trackId);
                            updateLibraryUI();
                            updateUI(item.trackId);
                        });
                    }

                    // play
                    const libPlayBtn = div.querySelector('.lib-playbtn');
                    const icon =  document.querySelectorAll('#icon');
                    if (libPlayBtn) {
                        libPlayBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            playSong(item);
                            updateUI(item.trackId);
                            // clear other highlight boxes across the page
                            document.querySelectorAll(".songs-box").forEach(s => s.style.backgroundColor = "transparent");
                            div.style.backgroundColor = "rgba(255, 255, 255, 0.1)";
                            document.querySelectorAll('.lib-playbtn').forEach(ic => {
                                try { ic.src = 'icon/play-button-arrowhead.png'; } catch(e) {}
                            });
                            try { libPlayBtn.src = 'icon/pause.png'; } catch(e) {}
                            icon.forEach(ic => {
                                try { ic.src = 'icon/pause2.png'; } catch(e) {}
                            });
                             prevBtns.forEach(btn => {
                                btn.disabled = true;
                            });
                            nextBtns.forEach(btn => {
                                btn.disabled = true;
                            });
                            
                        });
                    }
                });
            });
        }
                
        // function to play a song preview and update the UI
        function playSong(item){
            // item is the song object passed from the click handler
            if (!item || !item.previewUrl) return;

            // reset previous box icon if switching to a different track
            if (currentBoxIcon && currentTrackId && String(currentTrackId) !== String(item.trackId)) {
                try { currentBoxIcon.src = 'icon/play-button-arrowhead2.png'; } catch(e) {}
            }
            // stop current audio if playing
            if (currentAudio) {
                currentAudio.pause();
                currentAudio.currentTime = 0;
            }
            currentAudio = new Audio(item.previewUrl);
            currentAudio.play().catch(err => console.error("Failed to play preview:", err));
            if(currentAudio){
                const iconEls = document.querySelectorAll('#icon');
                iconEls.forEach(ic => {
                    try { ic.src = 'icon/pause2.png'; } catch(e) {}
                });
            }

            // set the current track id and current box icon reference, update its icon
            try {
                currentTrackId = item.trackId;
                currentBoxIcon = document.querySelector(`.box[data-trackid="${currentTrackId}"] .icon2`);
                if (currentBoxIcon) currentBoxIcon.src = 'icon/pause2.png';
            } catch(e) {
                currentBoxIcon = null;
            }
            // wait for metadata before reading duration/currentTime
            currentAudio.addEventListener('timeupdate', () => {
                // update all visible timeline UI elements so desktop/mobile footers stay in sync
                const lefts = Array.from(document.querySelectorAll('.left.timeline'));
                const rights = Array.from(document.querySelectorAll('.right.timeline'));
                const circles = Array.from(document.querySelectorAll('.circle'));
                const circles2 = Array.from(document.querySelectorAll('.circle2'));

                if (currentAudio.currentTime) {
                    const leftText = convertSeconds(Math.floor(currentAudio.currentTime));
                    const percent = currentAudio.duration ? (currentAudio.currentTime / currentAudio.duration) * 100 : 0;
                    lefts.forEach(el => { try { el.innerHTML = leftText; } catch (e) {} });
                    if (currentAudio.duration) circles.forEach(c => { try { c.style.left = percent + '%'; } catch (e) {} });
                    if (currentAudio.duration) circles2.forEach(c => { try { c.style.left = percent + '%'; } catch (e) {} });
                } else {
                    lefts.forEach(el => { try { el.innerHTML = '--:--'; } catch (e) {} });
                }

                if (currentAudio.duration) {
                    const durText = convertSeconds(Math.floor(currentAudio.duration));
                    rights.forEach(el => { try { el.innerHTML = durText; } catch (e) {} });
                } else {
                    rights.forEach(el => { try { el.innerHTML = '--:--'; } catch (e) {} });
                }
            });

            // prepare display fields from the passed item
            const name = item.collectionName || item.trackName || '';
            const displayName = name.length > 15 ? name.substring(0, 15) + '...' : name;
            const artistname = item.artistName || '';
            const displayartistname = artistname.length > 15 ? artistname.substring(0, 15) + '...' : artistname;
            const esc = s => String(s || '').replace(/"/g, '&quot;');

            // show only the current song in song-control section
            const songInfo = document.querySelector(".song-section");
            if (songInfo) {
                // create the replacement node
                const div = document.createElement("div");
                div.className = "song-info2";
                div.innerHTML = `
                    <img src="${item.artworkUrl100 || ''}" alt="">
                    <div class="song-info">
                        <h3 title="${esc(name)}">${displayName}</h3>
                        <p><span title="${esc(artistname)}">${displayartistname}</span></p>
                    </div>
                    <img class="add-to-library" title="Add to library" src="icon/plus.png" alt="">
                `;

                // find an existing element to replace (prefer the .song-info2 node)
                const oldChild = songInfo.querySelector('.song-info2') || songInfo.firstElementChild;
                if (oldChild) {
                    songInfo.replaceChild(div, oldChild);
                    songInfo.style.opacity = "1";
                    songInfo.style.cursor = "default";
                    // protect fragile DOM path access
                    const node = document.body?.childNodes?.[5]?.childNodes?.[3];
                    if (node && node.style) node.style.pointerEvents = "auto";
                } else {
                    // nothing to replace — append as a fallback
                    songInfo.appendChild(div);
                }
            } else {
                console.error(".song-section not found in DOM");
            }
            // another song-info-section update for mobile view
            if(currentAudio && currentAudio.src && currentAudio.src.includes(item.previewUrl)){
                if (window.innerWidth <= 600) {
                    const musicControl = document.querySelector(".music-control");
                    if (musicControl) {
                        // create the replacement node
                        const div = document.createElement("div");
                        div.className = "song-info3";
                        div.innerHTML = `
                                <img src="${item.artworkUrl100 || ''}" alt="">
                                <div class="song-info">
                                    <h3 title="${esc(name)}">${displayName}</h3>
                                    <p><span title="${esc(artistname)}">${displayartistname}</span></p>
                                </div>
                        `;
                        musicControl.appendChild(div);
                        musicControl.style.display = "flex";

                        // find an existing element to replace (prefer the .song-info2 node)
                        const oldChild = musicControl.querySelector('.song-info3') || musicControl.firstElementChild;
                        if (oldChild) {
                            musicControl.replaceChild(div, oldChild);
                        } else {
                            
                        }
                    } else {
                        console.error(".music-control not found in DOM");
                    }             
                } else {
                    console.error(".music-control not found in DOM");
                    
                }
                    
            }
            
                // attach the footer add-to-library buttons (support multiple instances on page)
                (function attachFooterAdd() {
                    const addButtons = Array.from(document.querySelectorAll(".add-to-library"));
                    if (!addButtons.length) return;
                    // set icon based on current state and attach handler per button
                    addButtons.forEach(btn => {
                        try { btn.src = isInlibrary(item.trackId) ? 'icon/minus.png' : 'icon/plus.png'; } catch (e) {}
                        // replace any existing onclick handler
                        btn.onclick = (e) => {
                            e.stopPropagation();
                            togglesong(item);
                            updateLibraryUI();
                            updateUI(item.trackId);
                            // refresh all footer add buttons to reflect state
                            addButtons.forEach(b => { try { b.src = isInlibrary(item.trackId) ? 'icon/minus.png' : 'icon/plus.png'; } catch (e) {} });
                        };
                    });
                })();

            // (moved library helper functions to main scope)

        }
        
        // attach handlers to all footer control instances so desktop/mobile copies work the same
        (function attachFooterControls() {
            const playPauseBtns = Array.from(document.querySelectorAll('#playPauseBtn'));
            const iconEls = Array.from(document.querySelectorAll('#icon'));

            function setAllIconsPaused() {
                iconEls.forEach(ic => { try { ic.src = 'icon/pause2.png'; } catch(e) {} });
                try { const activeIcon = document.querySelector(`.box[data-trackid="${currentTrackId}"] .icon2`); if (activeIcon) activeIcon.src = 'icon/pause2.png'; } catch(e) {}
                
            }
            function setAllIconsPlay() {
                iconEls.forEach(ic => { try { ic.src = 'icon/play-button-arrowhead2.png'; } catch(e) {} });
                try { const activeIcon = document.querySelector(`.box[data-trackid="${currentTrackId}"] .icon2`); if (activeIcon) activeIcon.src = 'icon/play-button-arrowhead2.png'; } catch(e) {}
            }

            playPauseBtns.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    if (!currentAudio) return;
                    
                    if (currentAudio.paused) {
                        currentAudio.play().catch(err => console.error('Play failed:', err));
                        setAllIconsPaused();
                    } else {
                        currentAudio.pause();
                        setAllIconsPlay();
                    }
                    const card = e.target.closest('.box');
                    // prefer the library row (.songs-box) but fallback to the card's direct parent container
                    const row = (card && card.closest('.songs-box')) || (card && card.parentElement) || null;
                    currentRow = row;
                    currentIndex = card ? String(card.dataset.index) : null;
                });
            });
                const prevBtns = Array.from(document.querySelectorAll('.previous-btn'));
                const nextBtns = Array.from(document.querySelectorAll('.next-btn'));
                prevBtns.forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        if (!currentRow) return;
                        const cards = currentRow.querySelectorAll('.box');
                        if (!cards.length) return;
                        const curr = parseInt(currentIndex || '0', 10);
                        const newIndex = (curr - 1 + cards.length) % cards.length;
                        const targetCard = cards[newIndex];
                        if (targetCard && targetCard.songData) {
                            currentIndex = String(newIndex);
                            playSong(targetCard.songData);
                        }
                    });
                });
                
                nextBtns.forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        if (!currentRow) return;
                        const cards = currentRow.querySelectorAll('.box');
                        if (!cards.length) return;
                        const curr = parseInt(currentIndex || '0', 10);
                        const newIndex = (curr + 1) % cards.length;
                        const targetCard = cards[newIndex];
                        if (targetCard && targetCard.songData) {
                            currentIndex = String(newIndex);
                            playSong(targetCard.songData);
                        }
                    });
                });
            const timelines = Array.from(document.querySelectorAll('.song-timeline'));
            const timelines2 = Array.from(document.querySelectorAll('.song-timeline2'));
            timelines.forEach(tl => {
                tl.addEventListener('click', (e) => {
                    if (!currentAudio || !currentAudio.duration) return;
                    const rect = tl.getBoundingClientRect();
                    const offsetX = e.clientX - rect.left;
                    const percent = Math.max(0, Math.min(1, offsetX / rect.width));
                    // update all visible circles so UI copies stay in sync
                    Array.from(document.querySelectorAll('.circle')).forEach(c => { try { c.style.left = (percent * 100) + '%'; } catch(e) {} });
                    currentAudio.currentTime = currentAudio.duration * percent;
                });
            });
            timelines2.forEach(tl => {
                tl.addEventListener('click', (e) => {
                    if (!currentAudio || !currentAudio.duration) return;
                    const rect = tl.getBoundingClientRect();
                    const offsetX = e.clientX - rect.left;
                    const percent = Math.max(0, Math.min(1, offsetX / rect.width));
                    // update all visible circles so UI copies stay in sync
                    Array.from(document.querySelectorAll('.circle2')).forEach(c => { try { c.style.left = (percent * 100) + '%'; } catch(e) {} });
                    currentAudio.currentTime = currentAudio.duration * percent;
                });
            });
        })();
        const search3 = document.querySelector(".search3");
        const search3btn = document.querySelector(".search3btn");
        if (search3btn && search3) {
            search3btn.addEventListener("click", () => {
                console.log("clicked")
                search3.style.width = "35%";
                search3.focus();
                // use window.matchMedia to test CSS media queries from JS
                if (window.matchMedia && window.matchMedia('(max-width: 390px)').matches) {
                    search3.style.width = "32%";
                }
            });

            // replace fragile body.children[1] listener with a robust outside-click detector
            document.addEventListener("click", (e) => {
                // if click is NOT inside search3 and NOT on the button that opens it, collapse the search
                if (!search3.contains(e.target) && !search3btn.contains(e.target)) {
                    search3.style.width = "0%";
                }
            });
        }
       
        let openaside = document.querySelector(".open-aside");
        let closeaside = document.querySelector(".close-aside");
        if (openaside && closeaside) {
            openaside.addEventListener("click", () => {
                document.querySelector(".aside").style.display = "flex";
                document.body.style.overflow = "hidden";
               
                
            });
            closeaside.addEventListener("click", () => {
                document.querySelector(".aside").style.display = "none";
                document.body.style.overflow = "auto";
            });
        }
        let openaside2 = document.querySelector(".open-aside2");
        let closeaside2 = document.querySelector(".close-aside2");
        if (openaside2 && closeaside2) {
            openaside2.addEventListener("click", () => {
                document.querySelector(".aside2").style.display = "flex";
                document.body.style.overflow = "hidden";
               
                
            });
            closeaside2.addEventListener("click", () => {
                document.querySelector(".aside2").style.display = "none";
                // document.body.style.overflow = "auto";
            });
        }
        
        document.querySelectorAll(".logo").forEach(logo => {
            logo.addEventListener("click",()=>{
                location.reload();
            });
        });
        document.querySelectorAll(".home-page").forEach(logo => {
            logo.addEventListener("click",()=>{
                location.reload();
            });
        });
        const library2 = document.querySelector(".library2");
        const leftcont3 = document.querySelector(".left-container3");
        const leftcont4 = document.querySelector(".left-container4");
        const rightsection = document.querySelector(".right-section");
        let isLibraryOpen = false;

        if (library2) {
            library2.addEventListener("click", () => {
                // toggle the open/close state
                isLibraryOpen = !isLibraryOpen;

                if (window.innerWidth <= 600) {
                    const hasSongs = getlibrary().length > 0;

                    if (isLibraryOpen) {
                        if (rightsection) rightsection.style.display = "none";

                        if (hasSongs) {
                            if (leftcont4) {
                                leftcont4.style.display = "flex";
                                leftcont4.style.width = "100vw";
                                leftcont4.style.transition = "all 0.2s ease-in-out";
                            }
                            if (leftcont3) leftcont3.style.display = "none";
                        } else {
                            if (leftcont3) {
                                leftcont3.style.display = "flex";
                                leftcont3.style.width = "100vw";
                                leftcont3.style.transition = "all 0.2s ease-in-out";
                            }
                            if (leftcont4) leftcont4.style.display = "none";
                        }
                    } else {
                        // ❌ close library view
                        if (leftcont3) leftcont3.style.display = "none";
                        if (leftcont4) leftcont4.style.display = "none";
                        if (rightsection) {
                            rightsection.style.display = "block";
                            rightsection.style.width = "100vw";
                            rightsection.style.transition = "all 0.2s ease-in-out";
                        }
                    }
                } 
                // Desktop / tablet remains same (no change)
                else {
                    const leftcont = document.querySelector(".left-container");
                    const leftcont2 = document.querySelector(".left-container2");

                    if (getlibrary().length === 0) {
                        if (leftcont) leftcont.style.display = "flex";
                        if (leftcont2) leftcont2.style.display = "none";
                    } else {
                        if (leftcont2) leftcont2.style.display = "flex";
                        if (leftcont) leftcont.style.display = "none";
                    }
                    if (rightsection) rightsection.style.display = "none";
                }
            });
        }else{
            console.error(".library not found in DOM");
            
        }
        const library = document.querySelector(".library");
        const closelibraryBtns = document.querySelectorAll(".close-library");
        const leftcont = document.querySelector(".left-container");
        const leftcont2 = document.querySelector(".left-container2");
        if (library) {
                library.addEventListener("click", (e) => {
                        if (getlibrary().length === 0) {
                            if (leftcont) {
                                leftcont.style.display = "flex";
                                leftcont.style.transform = "translateX(0%)";
                                leftcont.style.transition = "all 0.2s ease-in-out";
                            }
                            if (leftcont2) leftcont2.style.display = "none";
                        } else {
                            if (leftcont2) {
                                leftcont2.style.display = "flex";
                                leftcont2.style.transform = "translateX(0%)";
                                leftcont2.style.transition = "all 0.2s ease-in-out";
                            }
                            if (leftcont) leftcont.style.display = "none";
                        }
                });
        }else {
            console.error(".library not found in DOM");
        }

        // attach close handler to all .close-library buttons (covers leftcont and leftcont2)
        closelibraryBtns.forEach(btn => btn.addEventListener('click', (e) => {
            const container = e.currentTarget.closest('.left-container, .left-container2');
            if (!container) return;
            container.style.transform = 'translateX(-110%)';
            container.style.transition = 'all 0.2s ease-in-out';
            container.addEventListener('transitionend', () => container.style.display = 'none', { once: true });
        }));
       // ensure library UI reflects persisted state on load
        try {
            if (typeof updateLibraryUI === 'function') updateLibraryUI();
        } catch (e) {
            console.error('Failed to initialize library UI:', e);
        }
    } catch (err) {
        console.error("Error loading songs:", err);
    }
}
main();