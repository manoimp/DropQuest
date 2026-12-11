-- Drop Builder · roda os testes do próprio Path of Building (pasta spec/System, feitos para a ferramenta "busted")
-- dentro do motor do DropQuest. Serve para duas coisas: provar que o nosso motor dá os mesmos números que o PoB e,
-- quando o PoB atualizar sozinho, só trocar para a versão nova se ela passar nos testes.
-- Uso: dq_testar('{"arquivos":["../spec/System/TestDefence_spec.lua", ...]}') → JSON { passou, falhou, erros }
local json = require("dkjson")

local R, ctx
local function novoCtx(nome, pai) return { nome = nome, pai = pai, antes = { }, depois = { }, fim = { } } end
local function nomeCompleto(c, n) local p = { n } while c and c.nome do table.insert(p, 1, c.nome) c = c.pai end return table.concat(p, " › ") end

function describe(nome, fn) local c = novoCtx(nome, ctx) ctx = c local ok, e = pcall(fn) for _, f in ipairs(c.fim) do pcall(f) end ctx = c.pai if not ok then R.falhou = R.falhou + 1 table.insert(R.erros, nomeCompleto(c, "(describe)") .. ": " .. tostring(e)) end end
context = describe
function before_each(fn) table.insert(ctx.antes, fn) end
function after_each(fn) table.insert(ctx.depois, fn) end
function setup(fn) fn() end
function teardown(fn) table.insert(ctx.fim, fn) end
lazy_setup, lazy_teardown, strict_setup, strict_teardown = setup, teardown, setup, teardown
function pending() end
function it(nome, fn)
	if type(fn) ~= "function" then R.pendente = (R.pendente or 0) + 1 return end   -- no busted, teste sem corpo = pendente
	local cadeia, c = { }, ctx
	while c do table.insert(cadeia, 1, c) c = c.pai end
	-- cada teste roda numa coroutine: código do PoB que demora mais de 50 ms (ex.: ItemDBControl ao ordenar) chama
	-- coroutine.yield(); fora de coroutine isso dava "attempt to yield across C-call boundary" e a versão nova do PoB
	-- era recusada só porque o PC estava ocupado (o teste passava ou falhava conforme a velocidade)
	local co = coroutine.create(function()
		for _, cc in ipairs(cadeia) do for _, f in ipairs(cc.antes) do f() end end
		fn()
	end)
	local ok, e = coroutine.resume(co)
	while ok and coroutine.status(co) ~= "dead" do ok, e = coroutine.resume(co) end
	for i = #cadeia, 1, -1 do for _, f in ipairs(cadeia[i].depois) do pcall(f) end end
	if ok then R.passou = R.passou + 1 else R.falhou = R.falhou + 1 if #R.erros < 60 then table.insert(R.erros, nomeCompleto(ctx, nome) .. ": " .. tostring(e)) end end
end
test = it

-- assert.are.equals / assert.is_true / assert.are_not.equals / assert.has_no.errors / assert.are.near ...
local function igual(a, b)
	if a == b then return true end
	if type(a) ~= "table" or type(b) ~= "table" then return false end
	for k, v in pairs(a) do if not igual(v, b[k]) then return false end end
	for k in pairs(b) do if a[k] == nil then return false end end
	return true
end
local VERIF = {
	equals = function(a, b) return a == b end, equal = function(a, b) return a == b end,
	same = function(a, b) return igual(a, b) end,
	near = function(a, b, tol) return math.abs(a - b) <= (tol or 0) end,
	["true"] = function(v) return v == true end, ["false"] = function(v) return v == false end,
	truthy = function(v) return v ~= nil and v ~= false end, falsy = function(v) return v == nil or v == false end,
	["nil"] = function(v) return v == nil end,
	errors = function(fn) return not pcall(fn) end, error = function(fn) return not pcall(fn) end,
	matches = function(p, s) return type(s) == "string" and s:match(p) ~= nil end, match = function(p, s) return type(s) == "string" and s:match(p) ~= nil end,
}
local function montar(partes)
	return setmetatable({ }, {
		__index = function(_, k) local n = { } for i, v in ipairs(partes) do n[i] = v end n[#n + 1] = k return montar(n) end,
		__call = function(_, ...)
			-- assert(cond, msg) puro: o mesmo do Lua (o código do PoB usa)
			if #partes == 0 then local v, msg = ... if not v then error(msg or "assertion failed!", 2) end return ... end
			local nega, nome = false, nil
			for _, p in ipairs(partes) do
				for t in tostring(p):gmatch("[^_]+") do
					local l = t:lower()
					if l == "not" or l == "no" then nega = not nega
					elseif VERIF[l] then nome = l end
				end
			end
			if not nome then error("assert desconhecido: " .. table.concat(partes, ".")) end
			local ok = VERIF[nome](...)
			if nega then ok = not ok end
			if not ok then
				local a, b = ...
				error(("assert.%s falhou (%s, %s)"):format(table.concat(partes, "."), tostring(a), tostring(b)), 2)
			end
			return ...
		end
	})
end
assert = montar({ })

function dq_testar(entrada)
	local p = json.decode(entrada)
	local total = { passou = 0, falhou = 0, erros = { }, arquivos = { } }
	for _, arq in ipairs(p.arquivos or { }) do
		R = { passou = 0, falhou = 0, erros = { } }
		ctx = nil
		local f, e = loadfile(arq)
		if not f then R.falhou = 1 R.erros[1] = arq .. ": " .. tostring(e) else local ok, e2 = pcall(f) if not ok then R.falhou = R.falhou + 1 table.insert(R.erros, arq .. ": " .. tostring(e2)) end end
		total.passou = total.passou + R.passou total.falhou = total.falhou + R.falhou total.pendente = (total.pendente or 0) + (R.pendente or 0)
		total.arquivos[#total.arquivos + 1] = { arquivo = arq:match("([^/]+)$"), passou = R.passou, falhou = R.falhou, pendente = R.pendente or 0 }
		for _, x in ipairs(R.erros) do if #total.erros < 80 then table.insert(total.erros, x) end end
	end
	newBuild()
	return json.encode(total)
end
