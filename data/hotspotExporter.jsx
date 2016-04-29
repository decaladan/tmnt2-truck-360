{
	
	var composition = app.project.activeItem;
	var layers = composition.selectedLayers;
	var properties = composition.selectedProperties;
	var numFrames = Math.floor(composition.duration / composition.frameDuration);
	
	var outputString = ''

	
	buildFile();
	writeFile();
	
	function buildFile() {
		if (properties.length == 0) {
			alert("No properties selected.");
		}
		else {
			exportProperties();
		}
	}
	
	function output(value) {
		outputString += value + "\r";
	}
	
	function writeFile() {
		var file = new File(Folder.desktop.absoluteURI + "/" + "export.txt");
		file.open("w","TEXT","????");
		file.write(outputString);
		file.close();
		file.execute();
	}
	
	function exportProperties() {
		var i = 0;
		var l = properties.length;
		// build properties list
		var x = 0;
		var y = properties.length;
		var source = [];
		var sourceCount = 0;
		var currentContainer;
		for (; x<y; ++x) {
			if (properties[x].valueAtTime != undefined) {
				// find parent
				var parentName;
				if (properties[x].parentProperty != undefined) {
					parentName = properties[x].parentProperty.name;
				}
				else {
					parentName = "Undefined Parent Source";
				}
				// build property
				output('' + parentName + ' = ');
				exportProperty(properties[x]);
			}
		}
	}
	
	function exportProperty(prop) {
		var val = prop.valueAtTime(0 * composition.frameDuration, true);
		if (val.length > 1) {
			exportMultiValue(prop);
		}
		else {
			exportSingleValue(prop);
		}
	}
	
	function exportSingleValue(prop) {
		var i = 0;
		var l = numFrames;
		var str = '' + prop.name + '=[';
		for (; i<l; ++i) {
			var time = i * composition.frameDuration;
			var val = prop.valueAtTime(time, true);
			str += '' +  val + ',';
		}
		str += "]";
		output(str);
	}
	
	function exportMultiValue(prop) {
		var i = 0;
		var l = numFrames;
		var str = '' + prop.name + '=[\n';
		for (; i<l; ++i) {
			var time = i * composition.frameDuration;
			var val = prop.valueAtTime(time, true);
			if (val.length > 0) {
				str += '';
				var x = 0;
				var y = val.length;
				for (; x<y; ++x) {
					str += ''+ val[x] + ',';
				}
				str += '';
			}
		}
		str += "]";
		output(str);
	}
	
	function outputObject(obj) {
		var out = "";
		for (var s in obj) {
			out += s + "\n";
		}
		alert(out);
	}

}