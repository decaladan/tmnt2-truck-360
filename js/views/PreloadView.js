PreloadView = function() {
	/*---------------------------------------------------
		VARIABLES
	--------------------------------------------------*/
	this.view = document.getElementById("preloader");
	this.loadCounter = document.getElementById("loadCount");
	this.loadBar = document.getElementById("loadBar");
	this.dispatcher = new Dispatcher();

};

PreloadView.prototype = {
	
	constructor : PreloadView,

	/*---------------------------------------------------
		INITIALIZER
	--------------------------------------------------*/
	init:function(){
		this.browserCheck();//Runs the intro() if browser is not IE 5-9
		this.bindEvents();
	},

	/*---------------------------------------------------
		SUPPOSED PUBLIC METHODS
	--------------------------------------------------*/

	updateProgress:function(prog){
		// JS only
		this.loadCounter.innerHTML = (Math.floor(prog)+'%').toString();
		this.loadBar.setAttribute('data-percent', Math.floor(prog));

		// $(this.view).find("#loadCount").html(Math.floor(prog)+'%');
		// $(this.view).find("#loadBar").attr('data-percent', Math.floor(prog));

	},


	/*--------------------------------------------------*/

	/*---------------------------------------------------
		EVENT HANDLERS
	--------------------------------------------------*/

	onTabTostart:function(event){
		this.dispatcher.dispatch("OUTRO_DONE_EVENT");
		this.animateOutro();
	},

	onIntroComplete : function(event){
		//Run the ready animation (incase the preloader already finished)
		this.dispatcher.dispatch("INTRO_DONE_EVENT");
	},
	
	onOutroComplete : function(){
		this.dispatcher.dispatch("OUTRO_DONE_EVENT");
	},

	/*--------------------------------------------------*/

	/*---------------------------------------------------
		FUNCTIONS 
	--------------------------------------------------*/
	bindEvents:function(){
		if(Detectizr.device.type != "desktop") document.getElementById("peloaderEnter").addEventListener("click",this.onTabTostart.bind(this));
	},
	
	browserCheck:function() {
		
		if(Detectizr.browser.name === 'ie' && Detectizr.browser.version < 10) {
			$('#browserupgrade').css('display', 'block');
		} else if(Detectizr.browser.name === 'firefox' && Detectizr.browser.version < 35) {
			$('#browserupgrade').css('display', 'block');
		} else if(Detectizr.browser.name === 'chrome' && Detectizr.browser.version < 40) {
			$('#browserupgrade').css('display', 'block');
		} else if(Detectizr.browser.name === 'safari' && Detectizr.browser.version < 8) {
			$('#browserupgrade').css('display', 'block');
		} else if(Detectizr.browser.name === 'opera' && Detectizr.browser.version < 34) {
			$('#browserupgrade').css('display', 'block');
		} else {
			//$('#browserupgrade').remove();
			this.intro();
		}
	},
	
	intro:function(){
		
		$(this.view).find("#loadBar").attr('data-percent', Math.floor(0));
		var tl = new TimelineMax({onComplete:this.onIntroComplete.bind(this)});
		tl.set('.preloader__bkg', {width:1, height:1})
			.to('.preloader__frame', 0.1, {alpha:1})
			.to('.preloader__bkg', 1.0, {width:'100%', ease:Circ.easeInOut})
			.to('.preloader__bkg', 1.0, {height:'100%', ease:Circ.easeInOut})
			.from('.preloader__loader', 0.75, {scale:0, ease:Circ.easeInOut}, 'grp-1')
			.from('.loader__guage', 0.75, {scale:0, alpha:0.0, rotation:-360, ease:Circ.easeOut, delay:0.05}, 'grp-1')
			.from('.preloader__truck', 0.5, {scaleX:0, scaleY:0, alpha:0, ease:Circ.easeInOut, delay:0.65}, 'grp-1')
			.from('.preloader__title', 0.5, {y:+50, alpha:0, ease:Circ.easeOut, delay:0.25}, 'grp-2')
			.from('.preloader__count', 0.5, {y:+20, alpha:0, ease:Circ.easeOut, delay:0.25}, 'grp-2')
			.from('.preloader__count__bar', 0.15, {scaleX:0, alpha:0, ease:Circ.easeOut, delay:0.25});
			
	},

	outro:function(){
		var tl = new TimelineMax();
		tl.to('.preloader__count__bar', 0.15, {scaleX:0, alpha:0, ease:Circ.easeOut})
		.to('.preloader__count', 0.5, {alpha:0, ease:Circ.easeOut});

		if(Detectizr.device.type != "desktop"){
			tl.set('.preloader__cta', {display:'block'})
			.to('.preloader__cta', 0.5, {alpha:1, ease:Circ.easeOut});
		}

		else{
			this.animateOutro();
		}
	},


	
	//..And hide the preloader html.
	animateOutro : function(){
		var tl = new TimelineMax({ onComplete : this.onOutroComplete.bind(this)});

		tl.to('.preloader__cta', 0.5, {delay:1,alpha:0, ease:Circ.easeOut})
			.to('.preloader__title', 0.25, {y:-20, alpha:0, ease:Circ.easeOut, delay:0.20},'grp1')
			.to('.preloader__truck', 0.25, {scaleX:0.5, scaleY:0.5, alpha:0, ease:Circ.easeInOut, delay:0.30}, 'grp1')
			.to('.loader__guage', 0.25, {scaleX:0, scaleY:0, alpha:0, rotation:-50, ease:Circ.easeOut, delay:0.40}, 'grp1')
			.to('.preloader__bkg', 0.5, {height:0, ease:Circ.easeInOut, delay:0.50}, 'grp1')
			.to('.preloader__loader', 0.5, {scaleX:0, scaleY:0, ease:Circ.easeInOut, delay:0.55}, 'grp1')
			.to('.preloader__bkg', 0.5, {width:0, ease:Circ.easeInOut, delay:0.5}, 'grp2')
			.to('#preloader', 0.3, {alpha:0, ease:Circ.easeOut, delay: 0.95}, 'grp2')
			.set('#preloader', {display:'none'});
	},
	
	/*--------------------------------------------------*/
};
