-- Drop Builder · ponte entre o DropQuest e o Path of Building PoE2 rodando sem janela.
-- É o mesmo caminho do HeadlessWrapper.lua do PoB (carrega o programa inteiro sem desenhar nada), com três ajustes:
-- o relógio de verdade (o do wrapper sempre devolve 0), as pastas das bibliotecas e funções que o DropQuest chama.
-- Roda com a pasta de trabalho = <pob>/src. DQ_RUNTIME = <pob>/runtime (definido antes de carregar este arquivo).
package.path = DQ_RUNTIME .. "/lua/?.lua;" .. DQ_RUNTIME .. "/lua/?/init.lua;" .. package.path
package.cpath = DQ_RUNTIME .. "/?." .. (DQ_EXT or "dll") .. ";" .. package.cpath

dofile("_SimpleGraphic.def.lua")
local inicio = os.clock()
function GetTime() return math.floor((os.clock() - inicio) * 1000) end
function GetVirtualScreenSize() return 1920, 1080 end
function GetScriptPath() return "." end
function GetRuntimePath() return DQ_RUNTIME end
function GetUserPath() return DQ_USUARIO or "." end
function ConPrintf() end

arg = { }   -- argumentos de linha de comando (o PoB lê; aqui não há nenhum)
__callbackTable__ = { }
function runCallback(name, ...)
	if __callbackTable__[name] then
		return __callbackTable__[name](...)
	elseif __mainObject__ and __mainObject__[name] then
		return __mainObject__[name](__mainObject__, ...)
	end
end
local l_require = require
function require(name)
	if name == "lcurl.safe" then return end   -- o DropQuest não deixa o PoB acessar a internet
	return l_require(name)
end

dofile("Launch.lua")
__mainObject__.continuousIntegrationMode = false
runCallback("OnInit")
runCallback("OnFrame")
if __mainObject__.promptMsg then error("PoB não abriu: " .. tostring(__mainObject__.promptMsg)) end
build = __mainObject__.main.modes["BUILD"]

-- as mesmas funções de ajuda do HeadlessWrapper.lua
function newBuild()
	if GlobalCache and GlobalCache.cachedData then wipeGlobalCache() end
	__mainObject__.main:SetMode("BUILD", false, "DropQuest")
	runCallback("OnFrame")
	build = __mainObject__.main.modes["BUILD"]
end
function loadBuildFromXML(xmlText, name)
	-- o último argumento (convertBuild) é o "Converter" que o PoB oferece para build salva noutra versão do jogo
	__mainObject__.main:SetMode("BUILD", false, name or "", xmlText, true)
	runCallback("OnFrame")
	build = __mainObject__.main.modes["BUILD"]
end
-- o PoB termina o cálculo nos quadros seguintes (buildFlag); roda até acabar
local function terminar()
	for _ = 1, 10 do
		if not (build and build.buildFlag) then break end
		runCallback("OnFrame")
	end
end

local json = require("dkjson")

-- os números que a tela usa (todos os valores numéricos do resultado principal, mais o resumo de cada tipo)
local function numeros(t)
	local o = { }
	for k, v in pairs(t or { }) do
		if type(v) == "number" and v == v and v ~= math.huge and v ~= -math.huge then o[k] = v end
	end
	return o
end

-- o que está equipado em cada slot, com tudo o que a janela do item (passar o mouse) mostra:
-- nome, base, raridade, qualidade, nível do item, requisito, defesas, dano da arma e as linhas de modificador
-- (com os valores já aplicados, como o PoB mostra), cada uma com o tipo (implícito, encantamento, runa, criado...)
local function linhasDe(it, lista, tipo, o)
	for _, ml in ipairs(lista or { }) do
		if it:CheckModLineVariant(ml) then
			local t = itemLib.formatModLine(ml)
			if t then
				t = t:gsub("%^x%x%x%x%x%x%x", ""):gsub("%^%d", "")
				local k = tipo
				if ml.fractured then k = "fraturado" elseif ml.desecrated then k = "profanado" elseif ml.crafted then k = "criado" elseif ml.mutated then k = "mutado" elseif ml.rune then k = "runa" elseif ml.enchant then k = "encant" end
				o[#o + 1] = { t = t, k = k, sem = ml.extra and true or nil }
			end
		end
	end
end
local function infoItem(it)
			local linhas = { }
			linhasDe(it, it.enchantModLines, "encant", linhas)
			linhasDe(it, it.runeModLines, "runa", linhas)
			linhasDe(it, it.implicitModLines, "implicito", linhas)
			linhasDe(it, it.explicitModLines, "explicito", linhas)
			local ar, wd = it.armourData or { }, it.weaponData and it.weaponData[1]
			return { nome = it.title or it.name, base = it.baseName, raridade = it.rarity, tipo = it.base and it.base.type,
				qualidade = it.quality, ilvl = it.itemLevel, req = it.requirements and it.requirements.level,
				corrompido = it.corrupted or nil, espelhado = it.mirrored or nil, linhas = linhas,
				defesa = { armadura = ar.Armour, evasao = ar.Evasion, es = ar.EnergyShield, ward = ar.Ward, bloqueio = ar.BlockChance },
				arma = wd and { fisMin = wd.PhysicalMin, fisMax = wd.PhysicalMax, fogo = wd.FireMin and { wd.FireMin, wd.FireMax }, frio = wd.ColdMin and { wd.ColdMin, wd.ColdMax },
					raio = wd.LightningMin and { wd.LightningMin, wd.LightningMax }, caos = wd.ChaosMin and { wd.ChaosMin, wd.ChaosMax },
					crit = wd.CritChance, aps = wd.AttackRate, dps = wd.TotalDPS, fisDps = wd.PhysicalDPS, eleDps = wd.ElementalDPS } or nil }
end
local function itensEquipados()
	local o = { }
	for nome, slot in pairs(build.itemsTab and build.itemsTab.slots or { }) do
		local it = slot.selItemId and slot.selItemId ~= 0 and build.itemsTab.items[slot.selItemId]
		if it and not slot.nodeId then o[nome] = infoItem(it) end
	end
	return o
end
-- joias encaixadas na árvore de passivas (qualquer raridade): o mesmo cartão do item + raio, limite e o nó do encaixe
local function joiasDaArvore()
	local o = { }
	for _, slot in pairs(build.itemsTab and build.itemsTab.slots or { }) do
		local it = slot.nodeId and slot.selItemId and slot.selItemId ~= 0 and build.itemsTab.items[slot.selItemId]
		if it then
			local j = infoItem(it)
			j.no = slot.nodeId
			j.ativo = (build.spec and build.spec.allocNodes and build.spec.allocNodes[slot.nodeId]) and true or false
			j.raio = it.jewelRadiusLabel; j.limite = it.limit
			o[#o + 1] = j
		end
	end
	table.sort(o, function(a, b) return (a.no or 0) < (b.no or 0) end)
	return o
end

-- os efeitos da gema no nível e qualidade dela, como o PoB escreve na janela da gema ("40% more Area of Effect",
-- "25% less Damage", "Critical Hit Chance: 5.00%"...): cada conjunto de estatísticas descrito pelo próprio PoB
local function efeitosDaGema(gi, ge)
	if not (ge and ge.statSets and build.data and build.data.describeStats and calcLib and calcLib.buildSkillInstanceStats) then return nil end
	local ok, linhas = pcall(function()
		local o = { }
		for _, statSet in ipairs(ge.statSets) do
			local nv = statSet.levels and (statSet.levels[gi.level or 1] or statSet.levels[1]) or { }
			if nv.critChance then o[#o + 1] = string.format("Critical Hit Chance: %.2f%%", nv.critChance) end
			if nv.baseMultiplier then o[#o + 1] = string.format("Attack Damage: %d%%", nv.baseMultiplier * 100) end
			local stats = calcLib.buildSkillInstanceStats(gi, ge, statSet, false)
			local desc = build.data.describeStats(stats, statSet.statDescriptionScope)
			for _, l in ipairs(desc or { }) do o[#o + 1] = l end
		end
		return o
	end)
	if ok and linhas and #linhas > 0 then return linhas end
	return nil
end
-- grupos de gemas de uma lista de grupos do PoB: nome de cada gema, nível e se é suporte
function gruposDe(lista, marcarPrincipal)
	local grupos = { }
	for i, g in ipairs(lista or { }) do
		local gemas = { }
		for _, gi in ipairs(g.gemList or { }) do
			-- a gema vem em gi.gemData (nome e se é suporte); gi.grantedEffect pode faltar antes do cálculo
			local ge = gi.grantedEffect or (gi.gemData and gi.gemData.grantedEffect)
			local sup = (gi.gemData and gi.gemData.grantedEffect and gi.gemData.grantedEffect.support) or (ge and ge.support) or false
			local gd = gi.gemData
			gemas[#gemas + 1] = { nome = (gd and gd.name) or (ge and ge.name) or gi.nameSpec, nivel = gi.level, qualidade = gi.quality, ativa = gi.enabled ~= false, suporte = sup and true or false,
				descricao = ge and ge.description or nil, efeitos = efeitosDaGema(gi, ge), lineage = (gd and gd.tags and gd.tags.lineage) and true or nil, tags = gd and gd.tagString ~= "" and gd.tagString or nil }
		end
		-- fonte: o grupo vem de um item (habilidade da arma, como Bow Shot) e não de gemas colocadas pelo jogador
		grupos[#grupos + 1] = { rotulo = g.label, ativo = g.enabled ~= false, principal = marcarPrincipal and (i == build.mainSocketGroup) or nil, fonte = g.source, gemas = gemas }
	end
	return grupos
end

local function resumo()
	local out = build.calcsTab and build.calcsTab.mainOutput or { }
	local env = build.calcsTab and build.calcsTab.mainEnv
	local skill = env and env.player and env.player.mainSkill
	local grupos = gruposDe(build.skillsTab and build.skillsTab.socketGroupList, true)
	return {
		pob = DQ_VERSAO,
		classe = build.spec and build.spec.curClassName, ascendencia = build.spec and build.spec.curAscendClassName,
		nivel = build.characterLevel,
		habilidade = skill and skill.activeEffect and skill.activeEffect.grantedEffect and skill.activeEffect.grantedEffect.name or nil,
		saida = numeros(out),
		grupos = grupos,
		itens = itensEquipados(),
		joias = joiasDaArvore(),
	}
end

-- calcula uma build do PoB (XML) e devolve o resumo em JSON
function dq_calcular(xml)
	-- guarda a build aberta: se a nova não abrir, ela volta (a tela continua com o que o jogador tinha)
	local anterior = __mainObject__.main.mode == "BUILD" and build and build.SaveDB and build:SaveDB("code")
	newBuild()
	loadBuildFromXML(xml, "DropQuest")
	terminar()
	-- a build não abriu (o PoB recusou o XML e voltou para a lista de builds)
	if __mainObject__.main.mode ~= "BUILD" or not build.spec or not build.calcsTab or not build.calcsTab.mainOutput then
		newBuild()
		if anterior then loadBuildFromXML(anterior, "DropQuest") terminar() end
		error("build-nao-abriu")
	end
	return json.encode(resumo())
end
-- build importada sem código do PoB (Mobalytics): a classe, a árvore de cada fase (números das passivas) e as gemas de
-- cada fase viram o XML do PoB, com os números de classe e a versão da árvore deste motor, e abrem como qualquer build
local function xmlEsc(s) return (tostring(s or ""):gsub("&", "&amp;"):gsub("<", "&lt;"):gsub(">", "&gt;"):gsub('"', "&quot;")) end
function dq_daBuild(entrada)
	local p = json.decode(entrada)
	newBuild()
	local tree = build.spec.tree
	local classId, ascId = nil, 0
	for id, c in pairs(tree.classes) do
		if c.name == p.classe then classId = id for aid, a in pairs(c.classes or { }) do if a.name == p.ascendencia then ascId = aid end end end
	end
	if not classId then error("classe desconhecida: " .. tostring(p.classe)) end
	local ver = build.spec.treeVersion or latestTreeVersion
	-- só vão para o PoB as gemas que ESTE motor conhece (nome exato): uma gema nova que ele ainda não tem era trocada
	-- por outra parecida (ex.: Shroud virava Electrocuting…). As que ficam de fora voltam em gemasFora para o aviso
	local conhecidas, fora, jaFora = { }, { }, { }
	for _, gd in pairs(data.gems or { }) do if gd.name then conhecidas[gd.name:lower()] = true end end
	local function conhece(n) return conhecidas[tostring(n or ""):lower()] end
	for _, g in ipairs(p.gemas or { }) do
		local limpos = { }
		for _, grupo in ipairs(g.grupos or { }) do
			local ok = { }
			for j, nome in ipairs(grupo) do
				if conhece(nome) then ok[#ok + 1] = nome
				elseif not jaFora[nome] then jaFora[nome] = true fora[#fora + 1] = nome end
				if j == 1 and not conhece(nome) then ok = nil break end   -- sem a habilidade, os suportes não têm onde ir
			end
			if ok and #ok > 0 then limpos[#limpos + 1] = ok end
		end
		g.grupos = limpos
	end
	-- habilidade principal: na última fase (a que abre), o grupo com mais suportes
	local principal, ultimo = 1, (p.gemas or { })[#(p.gemas or { })]
	if ultimo then local mais = -1 for i, g in ipairs(ultimo.grupos or { }) do if #g > mais then mais = #g principal = i end end end
	local t = { '<?xml version="1.0" encoding="UTF-8"?>', '<PathOfBuilding2>' }
	t[#t + 1] = string.format('<Build level="%d" className="%s" ascendClassName="%s" mainSocketGroup="' .. principal .. '" viewMode="TREE" characterLevelAutoMode="false"/>', tonumber(p.nivel) or 90, xmlEsc(p.classe), xmlEsc(p.ascendencia or "None"))
	t[#t + 1] = string.format('<Tree activeSpec="%d">', math.max(1, #(p.arvores or { })))
	for _, a in ipairs(p.arvores or { }) do t[#t + 1] = string.format('<Spec title="%s" treeVersion="%s" classId="%d" ascendClassId="%d" nodes="%s"/>', xmlEsc(a.titulo), ver, classId, ascId, table.concat(a.nos or { }, ",")) end
	t[#t + 1] = '</Tree>'
	t[#t + 1] = string.format('<Skills activeSkillSet="%d" defaultGemLevel="normalMaximum" defaultGemQuality="0">', math.max(1, #(p.gemas or { })))
	for i, g in ipairs(p.gemas or { }) do
		t[#t + 1] = string.format('<SkillSet id="%d" title="%s">', i, xmlEsc(g.titulo))
		for _, grupo in ipairs(g.grupos or { }) do
			t[#t + 1] = '<Skill enabled="true" mainActiveSkill="1">'
			for j, nome in ipairs(grupo) do t[#t + 1] = string.format('<Gem nameSpec="%s" level="%d" quality="0" enabled="true"/>', xmlEsc(nome), j == 1 and 20 or 1) end
			t[#t + 1] = '</Skill>'
		end
		t[#t + 1] = '</SkillSet>'
	end
	t[#t + 1] = '</Skills>'
	t[#t + 1] = '</PathOfBuilding2>'
	local r = json.decode(dq_calcular(table.concat(t, "\n")))
	if #fora > 0 then r.gemasFora = fora end
	return json.encode(r)
end
-- build vazia (só a classe no nível 1): para conferir que o motor abriu
function dq_vazia()
	newBuild()
	return json.encode(resumo())
end
-- a build atual exportada no formato do PoB (XML), para guardar e compartilhar
function dq_xml()
	return build:SaveDB("code")
end

-- equipa um item a partir do texto do jogo (Ctrl+C), como o "colar item" do PoB; slot = "Weapon 1", "Body Armour"...
function dq_equipar(entrada)
	local p = json.decode(entrada)
	local item = new("Item"):Item(p.texto)
	if not item.base then error("item não reconhecido pelo PoB") end
	build.itemsTab:AddItem(item, true)
	local s = build.itemsTab.slots[p.slot]
	if not s then error("slot desconhecido: " .. tostring(p.slot)) end
	s:SetSelItemId(item.id)
	build.itemsTab:PopulateSlots()
	build.buildFlag = true
	runCallback("OnFrame")
	return json.encode(resumo())
end
-- árvore do editor (Drop Builder › Árvore de passivas) → árvore do PoB: classe, ascendência e as passivas pegas (com o
-- conjunto de arma). Os itens e as gemas continuam; o que as passivas dão (inclusive "Grants Skill" das ascendências,
-- como Hollow Form) o próprio PoB calcula e põe nas habilidades
function dq_arvore(entrada)
	local p = json.decode(entrada)
	local spec = build.spec
	local tree = spec.tree
	local classId, ascId = spec.curClassId, 0
	for id, c in pairs(tree.classes) do
		if c.name == p.classe then classId = id; for aid, a in pairs(c.classes or { }) do if a.name == p.ascendencia then ascId = aid end end end
	end
	local nos, ws = { }, { }
	for _, x in ipairs(p.nos or { }) do local h = tonumber(x[1] or x); if h then nos[#nos + 1] = h; ws[h] = tonumber(x[2]) or 0 end end
	spec:ImportFromNodeList(nil, classId, ascId, spec.curSecondaryAscendClassId or 0, nos, ws, { }, { })
	spec:AddUndoState()
	build.buildFlag = true
	runCallback("OnFrame")
	local r = resumo()
	local n, faltam = 0, 0
	for _ in pairs(spec.allocNodes) do n = n + 1 end
	for _, h in ipairs(nos) do if not spec.nodes[h] then faltam = faltam + 1 end end
	r.alocadas = n; r.naoExistem = faltam
	if p.depurar then local fora = { } for _, h in ipairs(nos) do if not spec.allocNodes[h] then fora[#fora + 1] = h end end r.fora = fora end
	return json.encode(r)
end
-- uma joia num encaixe ESCOLHIDO da árvore (o nó do encaixe): texto vazio tira a joia que estiver lá
function dq_joiaNo(entrada)
	local p = json.decode(entrada)
	local tab, no = build.itemsTab, tonumber(p.no)
	local alvo
	for _, slot in pairs(tab.slots) do if slot.nodeId == no then alvo = slot end end
	if not alvo then error("esse nó não é um encaixe de joia") end
	if p.texto and p.texto ~= "" then
		local item = new("Item"):Item(p.texto)
		if not item.base then error("joia não reconhecida pelo PoB") end
		tab:AddItem(item, true)
		alvo:SetSelItemId(item.id)
	else
		alvo:SetSelItemId(0)
	end
	tab:PopulateSlots()
	build.buildFlag = true
	runCallback("OnFrame")
	return json.encode(resumo())
end
-- joias do Crafting → encaixes de joia da árvore: cada joia vai para um encaixe livre, primeiro os alocados (a joia
-- vale) e depois os não alocados (fica no encaixe, sem efeito até alocar). A joia igual que já está encaixada não
-- entra de novo (clicar duas vezes no botão não duplica); as joias que a build já tinha continuam onde estão
function dq_joias(entrada)
	local p = json.decode(entrada)
	local tab = build.itemsTab
	local function chave(it) local t = { it.name or "", it.baseName or "" } for _, l in ipairs(it.explicitModLines or { }) do t[#t + 1] = l.line end return table.concat(t, "|") end
	local ja, livres, livresOff = { }, { }, { }
	for _, slot in pairs(tab.slots) do
		if slot.nodeId then
			local it = slot.selItemId and slot.selItemId ~= 0 and tab.items[slot.selItemId]
			if it then local k = chave(it); ja[k] = (ja[k] or 0) + 1
			elseif build.spec and build.spec.allocNodes and build.spec.allocNodes[slot.nodeId] then livres[#livres + 1] = slot
			else livresOff[#livresOff + 1] = slot end
		end
	end
	local porNo = function(a, b) return a.nodeId < b.nodeId end
	table.sort(livres, porNo); table.sort(livresOff, porNo)
	local postas, semAlocar, semEncaixe, iguais = 0, 0, 0, 0
	for _, texto in ipairs(p.textos or { }) do
		local item = new("Item"):Item(texto)
		if item.base then
			local k = chave(item)
			if ja[k] and ja[k] > 0 then ja[k] = ja[k] - 1; iguais = iguais + 1
			else
				local slot = table.remove(livres, 1)
				if not slot then slot = table.remove(livresOff, 1); if slot then semAlocar = semAlocar + 1 end end
				if slot then tab:AddItem(item, true); slot:SetSelItemId(item.id); postas = postas + 1 else semEncaixe = semEncaixe + 1 end
			end
		end
	end
	tab:PopulateSlots()
	build.buildFlag = true
	runCallback("OnFrame")
	local r = resumo()
	r.joiasPostas = postas; r.joiasSemAlocar = semAlocar; r.joiasSemEncaixe = semEncaixe; r.joiasIguais = iguais
	return json.encode(r)
end
-- nível do personagem
function dq_nivel(n)
	build.characterLevel = tonumber(n) or 1
	build.characterLevelAutoMode = false
	if build.configTab then build.configTab:BuildModList() end
	build.buildFlag = true
	runCallback("OnFrame")
	return json.encode(resumo())
end
-- classe (e ascendência, opcional): o nome em inglês, como no PoB ("Ranger", "Deadeye")
function dq_classe(entrada)
	local p = json.decode(entrada)
	local spec = build.spec
	for id, c in pairs(spec.tree.classes) do
		if c.name == p.classe then
			spec:SelectClass(id)
			if p.ascendencia then for aid, a in pairs(c.classes or { }) do if a.name == p.ascendencia then spec:SelectAscendClass(aid) end end end
			spec:AddUndoState()
			build.buildFlag = true
			runCallback("OnFrame")
			return json.encode(resumo())
		end
	end
	error("classe desconhecida: " .. tostring(p.classe))
end
-- qual grupo de gemas é a habilidade principal (o DPS mostrado é dela)
function dq_principal(i)
	build.mainSocketGroup = tonumber(i) or 1
	build.buildFlag = true
	runCallback("OnFrame")
	return json.encode(resumo())
end
-- tira o item do slot
function dq_tirar(slot)
	local s = build.itemsTab.slots[slot]
	if s then s:SetSelItemId(0) build.itemsTab:PopulateSlots() build.buildFlag = true runCallback("OnFrame") end
	return json.encode(resumo())
end
-- as classes e ascendências da árvore (para a tela escolher)
function dq_classes()
	local o = { }
	for _, c in pairs(build.spec.tree.classes) do
		local asc = { }
		for _, a in pairs(c.classes or { }) do if a.name and a.name ~= "None" then asc[#asc + 1] = a.name end end
		table.sort(asc)
		o[#o + 1] = { nome = c.name, ascendencias = asc }
	end
	table.sort(o, function(a, b) return a.nome < b.nome end)
	return json.encode(o)
end
-- Comparar item: o item (texto no formato do PoB) no lugar do que está equipado em cada slot em que ele cabe, SEM mudar
-- a build: é a mesma conta que o PoB mostra ao passar o mouse num item ("replacing ..."). Frasco e patuá: ligado/desligado.
function dq_comparar(entrada)
	local p = json.decode(entrada)
	local item = new("Item"):Item(p.texto)
	if not item.base then error("item-nao-reconhecido") end
	local tab = build.itemsTab
	local calcFunc, base = build.calcsTab:GetMiscCalculator()
	local o = { item = infoItem(item), antes = numeros(base), slots = { } }
	if item.base.flask then
		o.slots[1] = { slot = "Flask", atual = false, depois = numeros(calcFunc({ toggleFlask = item })) }
	elseif item.base.charm then
		o.slots[1] = { slot = "Charm", atual = false, depois = numeros(calcFunc({ toggleCharm = item })) }
	else
		for nome, slot in pairs(tab.slots) do
			local valido = not slot.nodeId and not slot.inactive and (not slot.weaponSet or slot.weaponSet == 1) and (slot.weaponSet or not slot.shown or slot.shown())
			if valido and tab:IsItemValidForSlot(item, nome) then
				local atual = slot.selItemId and slot.selItemId ~= 0 and tab.items[slot.selItemId]
				o.slots[#o.slots + 1] = { slot = nome, atual = atual and infoItem(atual) or false, depois = numeros(calcFunc({ repSlotName = nome, repItem = item })) }
			end
		end
	end
	table.sort(o.slots, function(a, b) return a.slot < b.slot end)
	return json.encode(o)
end

-- a build que está aberta agora (sem mudar nada): a tela pergunta ao voltar para o Drop Builder
function dq_atual()
	return json.encode(resumo())
end

-- tudo o que o HUD precisa: cada conjunto de árvore (passivas e o conjunto de arma de cada uma) e cada conjunto de gemas,
-- com o título que o jogador deu no PoB ("Act 1", "Endgame"...). O DropQuest decide para qual ato/fase cada um vai.
function dq_paraHud()
	local arvores = { }
	for _, spec in ipairs(build.treeTab and build.treeTab.specList or { }) do
		local nos = { }
		for id, node in pairs(spec.allocNodes or { }) do
			if node.type ~= "ClassStart" and node.type ~= "AscendClassStart" then
				-- passiva de atributo ("+5 to any Attribute"): qual o jogador escolheu (Strength, Dexterity, Intelligence)
				local ov = spec.hashOverrides and spec.hashOverrides[id]
				local at = ov and ov.isAttribute and ({ Strength = "s", Dexterity = "d", Intelligence = "i" })[ov.dn] or nil
				nos[#nos + 1] = { id, node.allocMode or 0, at }
			end
		end
		arvores[#arvores + 1] = { titulo = spec.title or "", nos = nos }
	end
	local conjuntos = { }
	local st = build.skillsTab
	for _, sid in ipairs(st and st.skillSetOrderList or { }) do
		local ss = st.skillSets[sid]
		if ss then conjuntos[#conjuntos + 1] = { titulo = ss.title or "", grupos = gruposDe(ss.socketGroupList, false) } end
	end
	return json.encode({ classe = build.spec and build.spec.curClassName, ascendencia = build.spec and build.spec.curAscendClassName, nivel = build.characterLevel, arvores = arvores, conjuntos = conjuntos, joias = joiasDaArvore(), pob = DQ_VERSAO })
end
